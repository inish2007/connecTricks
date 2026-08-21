# CLAUDE.md — SkillBridge Agent File

This file is read by Claude Code at the start of every session in this repo. It defines project context, conventions, and guardrails so the agent doesn't drift or re-litigate decisions already made.

---

## Project
**SkillBridge** — 3-portal matching platform (Student Innovator / MSME Owner / Skilled Worker).
Source of truth for product scope: `SkillBridge_PRD.md` (PRD, schema, journeys, scoring logic).

## Tech Stack (locked — do not swap without asking)
- Frontend: React + Vite, Tailwind
- Backend/DB/Auth/Storage: Supabase (Postgres)
- AI calls: Gemini or Claude (resume parsing, job rec, learning path) — never write AI output directly to DB; always validate/shape it in code first
- Matching: rule-based scoring for MVP (see PRD §5.1) — no vector DB yet

## Non-negotiable conventions
- One shared `matches` table and one scoring function used by all 3 portals — do not fork matching logic per role.
- Role is set once at signup and stored on `users.role`. Never infer role from context elsewhere.
- Resume/ID files go to Supabase Storage; only URLs are stored in Postgres, never raw files in DB rows.
- All AI-extracted data (resume fields, job recs) is written to its own `extracted_*` / dedicated columns — never overwrites user-entered fields.
- Every new table needs RLS policies before it's considered "done" — don't ship an open table.
- Keep components role-agnostic where possible: one `<SearchPage>`, one `<ResultCard>`, data source swapped by role — not three parallel component trees.

## Working style
- Work strictly in the phase order defined in `BUILD_PROMPTS.md`. Do not start Phase N+1 work while Phase N has open TODOs.
- Before writing new code, check if a component/table/util for this already exists — extend, don't duplicate.
- After each phase: run the app, confirm the phase's stated "done when" criteria, then stop and report back before continuing — don't auto-chain into the next phase.
- If a requirement is ambiguous, default to the simplest MVP interpretation in the PRD, state the assumption in your reply, and continue — don't block on it.

## Explicitly out of scope for now (don't build unless asked)
- Real ID/proof verification (OCR, manual review) — store upload + "pending" flag only
- Vector DB / embeddings-based matching
- Chat/messaging between matched users
- Notifications
