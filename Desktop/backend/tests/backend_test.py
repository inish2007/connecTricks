"""KriyaHub backend API tests: talent directory, AI matchmaker, acceptance."""
import os

import pytest
import requests
from dotenv import dotenv_values

frontend_env = dotenv_values("/app/frontend/.env")
base_url = os.environ.get("REACT_APP_BACKEND_URL") or frontend_env.get("REACT_APP_BACKEND_URL")
if not base_url:
    raise RuntimeError("REACT_APP_BACKEND_URL missing")
BASE_URL = base_url.rstrip("/")
API = f"{BASE_URL}/api"

TALENT_FIELDS = ["id", "name", "role", "skills", "rate", "availability", "verified", "image", "bio", "type"]


@pytest.fixture(scope="session")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------- Root / health ----------
class TestHealth:
    def test_root(self, client):
        r = client.get(f"{API}/", timeout=30)
        assert r.status_code == 200, r.text
        assert "message" in r.json()


# ---------- GET /api/talent ----------
class TestTalent:
    def test_all_talent(self, client):
        r = client.get(f"{API}/talent", timeout=30)
        assert r.status_code == 200, r.text
        data = r.json()
        assert isinstance(data, list)
        assert len(data) == 12, f"expected 12 talent, got {len(data)}"
        for item in data:
            for f in TALENT_FIELDS:
                assert f in item, f"missing {f} in {item.get('id')}"
            assert isinstance(item["skills"], list) and len(item["skills"]) > 0
            assert isinstance(item["rate"], int)
            assert isinstance(item["verified"], bool)
            assert item["type"] in ("student", "trade")
            assert item["image"].startswith("http")
            assert "_id" not in item

    def test_students_filter(self, client):
        r = client.get(f"{API}/talent", params={"type": "student"}, timeout=30)
        assert r.status_code == 200
        data = r.json()
        assert len(data) == 6
        assert all(t["type"] == "student" for t in data)

    def test_trades_filter(self, client):
        r = client.get(f"{API}/talent", params={"type": "trade"}, timeout=30)
        assert r.status_code == 200
        data = r.json()
        assert len(data) == 6
        assert all(t["type"] == "trade" for t in data)

    def test_invalid_type_returns_all(self, client):
        r = client.get(f"{API}/talent", params={"type": "bogus"}, timeout=30)
        assert r.status_code == 200
        assert len(r.json()) == 12

    def test_unique_ids(self, client):
        data = client.get(f"{API}/talent", timeout=30).json()
        ids = [t["id"] for t in data]
        assert len(ids) == len(set(ids))


# ---------- POST /api/match ----------
def _valid_talent_ids(client):
    return {t["id"] for t in client.get(f"{API}/talent", timeout=30).json()}


def _assert_match_shape(data, valid_ids):
    assert isinstance(data["team_fit"], int)
    assert 0 <= data["team_fit"] <= 100
    assert isinstance(data["rationale"], str) and data["rationale"].strip()
    assert isinstance(data["impact_note"], str) and data["impact_note"].strip()
    assert isinstance(data["ai_powered"], bool)
    members = data["members"]
    assert isinstance(members, list)
    assert 1 <= len(members) <= 3, f"expected up to 3 members, got {len(members)}"
    seen = set()
    for m in members:
        for f in ["id", "name", "role", "score", "reason", "skills", "image"]:
            assert f in m, f"member missing {f}"
        assert m["id"] in valid_ids, f"member id {m['id']} not in talent pool"
        assert m["id"] not in seen, "duplicate member in team"
        seen.add(m["id"])
        assert isinstance(m["score"], int)
        assert isinstance(m["skills"], list)
        assert m["image"].startswith("http")


class TestMatch:
    briefs = [
        {"title": "Smart energy monitor for our workshop",
         "description": "We need an IoT device with ESP32 sensors to monitor power usage on our lathe machines, plus a React dashboard for the floor supervisor. Also needs a wired control panel installed.",
         "budget": 150000, "timeline_weeks": 6},
        {"title": "Custom stainless steel display fixtures",
         "description": "We fabricate retail displays and need TIG welding, sheet metal work and precise CAD cutlists for wooden enclosures. Also want a simple app to track orders.",
         "budget": 220000, "timeline_weeks": 8},
    ]

    @pytest.mark.parametrize("brief", briefs, ids=["iot-brief", "fabrication-brief"])
    def test_match_returns_valid_team(self, client, brief):
        r = client.post(f"{API}/match", json=brief, timeout=120)
        assert r.status_code == 200, r.text
        data = r.json()
        _assert_match_shape(data, _valid_talent_ids(client))
        assert len(data["members"]) == 3, f"expected 3 members, got {len(data['members'])}"
        print(f"[{brief['title'][:30]}] ai_powered={data['ai_powered']} fit={data['team_fit']} "
              f"members={[m['id'] for m in data['members']]}")

    def test_match_minimal_body(self, client):
        r = client.post(f"{API}/match", json={"title": "x", "description": "y"}, timeout=120)
        assert r.status_code == 200, r.text
        _assert_match_shape(r.json(), _valid_talent_ids(client))

    def test_match_missing_required_field_422(self, client):
        r = client.post(f"{API}/match", json={"title": "only title"}, timeout=60)
        assert r.status_code == 422, r.text

    def test_match_persists_id(self, client):
        r = client.post(f"{API}/match", json={
            "title": "TEST_persist brief", "description": "welding and firmware work",
            "budget": 50000, "timeline_weeks": 4}, timeout=120)
        assert r.status_code == 200
        assert isinstance(r.json().get("id"), str) and len(r.json()["id"]) > 10


# ---------- POST /api/accept ----------
class TestAccept:
    def test_accept_success(self, client):
        m = client.post(f"{API}/match", json={
            "title": "TEST_accept brief", "description": "IoT sensors and welding",
            "budget": 90000, "timeline_weeks": 5}, timeout=120).json()
        ids = [x["id"] for x in m["members"]]
        r = client.post(f"{API}/accept", json={
            "match_id": m["id"], "project_title": "TEST_accept brief", "member_ids": ids}, timeout=30)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["ok"] is True
        assert data["accepted"] == len(ids)

    def test_accept_empty_member_ids_400(self, client):
        r = client.post(f"{API}/accept", json={
            "match_id": None, "project_title": "TEST_empty", "member_ids": []}, timeout=30)
        assert r.status_code == 400, r.text
        assert "detail" in r.json()

    def test_accept_missing_title_422(self, client):
        r = client.post(f"{API}/accept", json={"member_ids": ["s1"]}, timeout=30)
        assert r.status_code == 422, r.text

    def test_accept_without_match_id(self, client):
        r = client.post(f"{API}/accept", json={
            "project_title": "TEST_no_match_id", "member_ids": ["s1", "t1"]}, timeout=30)
        assert r.status_code == 200, r.text
        assert r.json()["accepted"] == 2
