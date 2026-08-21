from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import json
import logging
import uuid
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timezone

from talent_data import ALL_TALENT, TALENT_BY_ID

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(mongo_url, serverSelectionTimeoutMS=2000)
db = client[os.environ.get('DB_NAME', 'test_database')]

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


# ---------- Models ----------
class MatchRequest(BaseModel):
    title: str
    description: str
    budget: Optional[float] = None
    timeline_weeks: Optional[int] = 6


class MatchMember(BaseModel):
    id: str
    name: str
    role: str
    initials: str
    type: str
    location: str
    skills: List[str]
    matched_skills: List[str] = []
    rate: int
    availability: str
    verified: bool
    image: str
    bio: str
    score: int
    reason: str


class MatchResponse(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    team_fit: int
    rationale: str
    impact_note: str
    members: List[MatchMember]
    ai_powered: bool


class AcceptRequest(BaseModel):
    match_id: Optional[str] = None
    project_title: str
    member_ids: List[str]


class TalentCreate(BaseModel):
    type: str  # "student" or "trade"
    name: str
    role: str
    org: Optional[str] = ""
    location: str
    skills: List[str]
    rate: int
    availability: str = "Available now"
    bio: str
    image: Optional[str] = ""


# ---------- Talent helpers ----------
def _initials(name: str) -> str:
    parts = [p for p in name.strip().split() if p]
    return (parts[0][0] + (parts[-1][0] if len(parts) > 1 else "")).upper() if parts else "?"


async def get_combined_talent() -> List[dict]:
    """Seed roster + user-submitted profiles from MongoDB."""
    try:
        custom = await db.talent.find({}, {"_id": 0}).to_list(500)
    except Exception as e:
        logger.warning(f"MongoDB not reachable, using in-memory seed talent pool: {e}")
        custom = []
    return ALL_TALENT + custom


def _matched_skills(talent: dict, brief: str) -> List[str]:
    hits = [s for s in talent["skills"] if s.lower() in brief]
    return hits if hits else talent["skills"][:2]


# ---------- Talent directory ----------
@api_router.get("/")
async def root():
    return {"message": "KriyaHub API live"}


@api_router.get("/talent")
async def get_talent(type: Optional[str] = None):
    pool = await get_combined_talent()
    if type in ("student", "trade"):
        return [t for t in pool if t["type"] == type]
    return pool


@api_router.post("/talent")
async def create_talent(req: TalentCreate):
    if req.type not in ("student", "trade"):
        raise HTTPException(status_code=422, detail="type must be 'student' or 'trade'")
    skills = [s.strip() for s in req.skills if s and s.strip()]
    if not skills:
        raise HTTPException(status_code=422, detail="Add at least one skill")
    profile = {
        "id": f"u{uuid.uuid4().hex[:8]}", "type": req.type, "name": req.name.strip(),
        "initials": _initials(req.name), "role": req.role.strip(), "org": (req.org or "").strip(),
        "location": req.location.strip(), "skills": skills, "rate": int(req.rate),
        "availability": req.availability.strip() or "Available now", "verified": False,
        "score": 87, "bio": req.bio.strip(),
        "image": (req.image or "").strip(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    try:
        await db.talent.insert_one({**profile, "_id": profile["id"]})
    except Exception as e:
        logger.warning(f"Failed to persist talent profile to DB: {e}")
    return profile


# ---------- AI Team Matchmaker ----------
def _build_member(talent: dict, score: int, reason: str, matched: Optional[List[str]] = None) -> MatchMember:
    return MatchMember(
        id=talent["id"], name=talent["name"], role=talent["role"], initials=talent["initials"],
        type=talent["type"], location=talent["location"], skills=talent["skills"],
        matched_skills=matched or [], rate=talent["rate"],
        availability=talent["availability"], verified=talent["verified"], image=talent.get("image", ""),
        bio=talent["bio"], score=score, reason=reason,
    )


def _fallback_match(req: MatchRequest, pool: List[dict]) -> MatchResponse:
    """Deterministic skill-overlap match used if the LLM is unavailable."""
    brief = f"{req.title} {req.description}".lower()
    ranked = []
    for t in pool:
        overlap = sum(1 for s in t["skills"] if s.lower() in brief)
        ranked.append((overlap, t["score"], t))
    ranked.sort(key=lambda x: (x[0], x[1]), reverse=True)
    picked = [r[2] for r in ranked[:3]]
    members = [_build_member(t, t["score"], f"Strong {t['role'].lower()} coverage for this brief.", _matched_skills(t, brief)) for t in picked]
    fit = round(sum(m.score for m in members) / len(members)) if members else 0
    return MatchResponse(
        team_fit=fit,
        rationale=f"Based on \"{req.title}\", this team pairs hands-on execution with rapid technical iteration.",
        impact_note=f"Prototype-ready in ~{req.timeline_weeks or 6} weeks · estimated savings ₹1.8L",
        members=members, ai_powered=False,
    )


async def _llm_match(req: MatchRequest, pool: List[dict]) -> MatchResponse:
    from emergentintegrations.llm.chat import LlmChat, UserMessage

    talent_by_id = {t["id"]: t for t in pool}
    brief = f"{req.title} {req.description}".lower()
    llm_pool = [
        {"id": t["id"], "name": t["name"], "role": t["role"], "type": t["type"],
         "skills": t["skills"], "location": t["location"], "rate": t["rate"],
         "availability": t["availability"], "bio": t["bio"]}
        for t in pool
    ]

    system_message = (
        "You are KriyaHub's AI Team Matchmaker. You assemble a complementary 3-person 'Micro-Agency' "
        "for an MSME project brief, blending skilled-trade workers (type 'trade') with student innovators "
        "(type 'student'). Pick people whose skills directly serve the brief and that cover different roles. "
        "Respond with STRICT JSON only, no markdown, no prose outside JSON."
    )
    user_text = (
        f"PROJECT BRIEF\nTitle: {req.title}\nDescription: {req.description}\n"
        f"Budget (INR): {req.budget}\nTimeline (weeks): {req.timeline_weeks}\n\n"
        f"AVAILABLE TALENT POOL (JSON):\n{json.dumps(llm_pool)}\n\n"
        "Select EXACTLY 3 members. Prefer a mix of at least one 'trade' and one 'student'. "
        "For each member, list matched_skills: the subset of THAT person's skills (verbatim from their skills array) "
        "that directly serve this brief. Return JSON with this exact shape:\n"
        "{\"team_fit\": <int 0-100>, \"rationale\": <1-2 sentence string>, "
        "\"impact_note\": <short string about timeline/savings>, "
        "\"members\": [{\"id\": <talent id>, \"score\": <int 0-100>, "
        "\"matched_skills\": [<subset of that person's skills>], \"reason\": <short string why this person fits>}]}"
    )

    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"match-{uuid.uuid4()}",
        system_message=system_message,
    ).with_model("anthropic", "claude-sonnet-4-6")

    resp = await chat.send_message(UserMessage(text=user_text))
    text = resp.strip()
    if text.startswith("```"):
        text = text.strip("`")
        if text.lower().startswith("json"):
            text = text[4:]
    start, end = text.find("{"), text.rfind("}")
    data = json.loads(text[start:end + 1])

    members, seen = [], set()
    for m in data.get("members", []):
        tid = m.get("id")
        talent = talent_by_id.get(tid)
        if not talent or tid in seen:
            continue
        seen.add(tid)
        raw_matched = m.get("matched_skills") or []
        matched = [s for s in raw_matched if s in talent["skills"]] or _matched_skills(talent, brief)
        members.append(_build_member(talent, int(m.get("score", talent["score"])), m.get("reason", ""), matched))
        if len(members) == 3:
            break
    if not members:
        raise ValueError("LLM returned no valid members")
    if len(members) < 3:
        for t in sorted(pool, key=lambda x: x["score"], reverse=True):
            if t["id"] in seen:
                continue
            members.append(_build_member(t, t["score"], f"Rounds out the team with {t['role'].lower()} coverage.", _matched_skills(t, brief)))
            seen.add(t["id"])
            if len(members) == 3:
                break

    return MatchResponse(
        team_fit=int(data.get("team_fit", round(sum(m.score for m in members) / len(members)))),
        rationale=data.get("rationale", ""),
        impact_note=data.get("impact_note", f"Prototype-ready in ~{req.timeline_weeks or 6} weeks."),
        members=members, ai_powered=True,
    )


@api_router.post("/match", response_model=MatchResponse)
async def create_match(req: MatchRequest):
    pool = await get_combined_talent()
    result = None
    if EMERGENT_LLM_KEY:
        try:
            result = await _llm_match(req, pool)
        except Exception as e:
            logger.warning(f"LLM match failed, using fallback: {e}")
    if result is None:
        result = _fallback_match(req, pool)

    doc = result.model_dump()
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    doc["brief"] = req.model_dump()
    try:
        await db.matches.insert_one({**doc, "_id": result.id})
    except Exception as e:
        logger.warning(f"Failed to persist match to DB: {e}")
    return result


@api_router.post("/accept")
async def accept_team(req: AcceptRequest):
    if not req.member_ids:
        raise HTTPException(status_code=400, detail="Shortlist at least one builder")
    record = {
        "_id": str(uuid.uuid4()),
        "match_id": req.match_id,
        "project_title": req.project_title,
        "member_ids": req.member_ids,
        "accepted_at": datetime.now(timezone.utc).isoformat(),
    }
    try:
        await db.acceptances.insert_one(record)
    except Exception as e:
        logger.warning(f"Failed to persist acceptance to DB: {e}")
    return {"ok": True, "accepted": len(req.member_ids), "id": record["_id"]}


# ---------- Live Sync API Endpoints ----------
class ProjectCreateRequest(BaseModel):
    title: str
    description: str
    budget: float
    timeline: str

class ProjectApplyRequest(BaseModel):
    project_id: str
    team_members: Optional[List[str]] = []

@api_router.post("/projects/create")
async def create_project_api(req: ProjectCreateRequest):
    project_doc = {
        "id": f"proj-{uuid.uuid4().hex[:8]}",
        "title": req.title,
        "description": req.description,
        "budget": req.budget,
        "timeline": req.timeline,
        "status": "open",
        "vector_score": 94,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    try:
        await db.projects.insert_one({**project_doc, "_id": project_doc["id"]})
    except Exception as e:
        logger.warning(f"Failed to persist project to DB: {e}")
    return project_doc

@api_router.get("/projects/feed")
async def get_projects_feed_api():
    try:
        projects = await db.projects.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    except Exception as e:
        logger.warning(f"MongoDB not reachable for project feed: {e}")
        projects = []
    if not projects:
        projects = [
            {
                "id": "proj-101",
                "title": "Solar Inverter Assembly & Testing line",
                "description": "Looking for an electrical engineering student & certified technician to assemble 500W micro-inverters.",
                "budget": 45000,
                "timeline": "4 weeks",
                "status": "open",
                "vector_score": 94,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": "proj-102",
                "title": "Precision CNC Jig Fabrication",
                "description": "Machining custom aluminum fixture jigs for automotive parts prototyping.",
                "budget": 32000,
                "timeline": "2 weeks",
                "status": "open",
                "vector_score": 91,
                "created_at": datetime.now(timezone.utc).isoformat()
            }
        ]
    return projects

@api_router.post("/projects/apply")
async def apply_project_api(req: ProjectApplyRequest):
    try:
        result = await db.projects.update_one(
            {"id": req.project_id},
            {"$set": {"status": "assigned", "assigned_team": req.team_members}}
        )
    except Exception as e:
        logger.warning(f"Failed to update project status in DB: {e}")
    return {"status": "assigned", "project_id": req.project_id, "team": req.team_members}



app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
