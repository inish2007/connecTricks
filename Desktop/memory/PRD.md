# KriyaHub — Product Requirements

## Problem statement
AI-powered marketplace matching blue-collar / skilled-trade workers with student innovators, so MSMEs can assemble small "Micro-Agency" teams to ship real projects.

## Design language (current)
Apple visionOS-inspired **Liquid Glass / Spatial Computing** UI.
- Pure **black** background (#000, NO blue), single accent **Liquid Amber / Champagne Gold** (#F59E0B → #D97706).
- Volumetric light-orb background (`SpatialBackground.jsx`, Framer Motion), floating glass navbar capsule.
- Glass materials via `.glass` / `.glass-elevated` + `.rim` (top specular) + `.spec` (cursor radial glow) utility classes in `App.css`; `rounded-3xl`, hover-lift spring.
- Fonts: Barlow Condensed (headings), IBM Plex Sans (body), IBM Plex Mono (meta). Lucide icons strokeWidth 1.6.

## Architecture
- **Frontend** `/app/frontend/src/App.js` — routes `/`, `/dashboard/msme`, `/dashboard/msme/review`, `/students`, `/trades`. Components: GlassCard, KriyaNav, HeroSpatialCards, TalentCard, Recommendation, Directory. Styles in `App.css` + `index.css`. `components/SpatialBackground.jsx`.
- **Backend** `/app/backend/server.py` (FastAPI + MongoDB via motor) + `/app/backend/talent_data.py` (seed pool: 6 students + 6 trades).
- **AI** Emergent LLM key (`EMERGENT_LLM_KEY` in backend/.env), model **anthropic/claude-sonnet-4-6** via emergentintegrations, with deterministic skill-overlap fallback.

## API endpoints
- `GET /api/talent?type=student|trade` → talent list.
- `POST /api/match` {title, description, budget, timeline_weeks} → {team_fit, rationale, impact_note, members[≤3], ai_powered}. Never 500s; falls back if LLM unavailable. Dedupes + tops up to 3.
- `POST /api/accept` {match_id, project_title, member_ids[]} → {ok, accepted}. 400 if member_ids empty. Persists to db.acceptances / db.matches.

## Implemented (2026-06)
- Full visionOS Liquid Glass redesign across all pages (replaced old obsidian-canvas/orange theme).
- NEW Student Innovation Hub (/students) + Skilled Trades Showcase (/trades) directory pages with images, verified badges, skill chips, invite CTA + error/retry state.
- Real FastAPI/MongoDB backend + Claude AI Team Matchmaker replacing the client-side mock.
- Team Review wired to real /api/accept; decision panel relabeled "Avg. member fit".
- Tested: backend 15/15 pytest pass; all frontend flows pass, zero console errors (iteration_4.json).

## Backlog (P1→P3)
- P1: Project Impact Dashboard (milestones, budget movement, delivery status).
- P1: Match explainability — skill-overlap breakdown per builder.
- P2: Talent onboarding/self-serve profile creation ("Join as talent").
- P2: Persist & list a user's posted projects + accepted teams.
- P3: Split App.js pages into src/pages/* as it grows.
