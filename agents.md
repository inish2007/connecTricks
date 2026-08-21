# AI Agent Rules for ConnecTricks

## Purpose
This file defines the default operating rules for future AI assistants working on this repository. The goal is to keep work aligned with the product, design, and engineering intent.

## Repository overview
This project is called ConnecTricks. It combines:
- A mobile app for students and trade fabricators
- A desktop web experience for the same product idea
- A FastAPI backend service
- Supabase integration for project data and realtime updates

The product is described in these documents:
- `PRD.md`
- `DRD.md`
- `TRD.md`

## Required behavior for AI agents

### 1. Read first, then change
Before making edits, read the relevant requirement and implementation files. Do not assume the problem is obvious without checking the product docs and the current code.

### 2. Preserve the project intent
Keep the core product idea intact:
- AI-powered matching between student and trade skill sets
- hardware and fabrication coordination
- escrow-backed project locking
- premium spatial UI

### 3. Match the existing architecture
- Use the existing folder structure and naming patterns.
- Prefer the same Supabase and frontend patterns already used in the project.
- Avoid adding new frameworks or heavy dependencies unless the task clearly requires it.

### 4. Keep the UI stable and mobile-safe
For mobile work:
- Prefer stable React Native primitives.
- Avoid unnecessary native-heavy or crash-prone libraries.
- Preserve the liquid-glass visual design and a calm, premium aesthetic.
- Keep screen flow consistent with the documented wireframes and UX requirements.

### 5. Make minimal, surgical edits
Do not make broad rewrites or unrelated cleanup. Fix the actual issue in the smallest possible scope.

### 6. Validate changes
Always verify the relevant behavior after a fix or code change using the smallest practical command or test. If no direct test exists, run the most relevant app-level validation available.

### 7. Document behavior changes
If a change modifies the product flow, UI behavior, API contract, or setup process, update the relevant documentation or note it in the task context.

## File-level responsibilities
- `PRD.md`: product goals, user stories, success metrics
- `DRD.md`: visual design and UX design system
- `TRD.md`: technical architecture, data model, backend expectations
- `Desktop/frontend/`: web client and frontend UI
- `mobile/`: mobile client and spatial UI screens
- `Desktop/backend/`: server logic, database integration, API behavior
- `Desktop/test_reports/`: validation artifacts and historical iteration notes

## Working rules
- No destructive changes to the repo without clear requirement coverage.
- Do not remove references to the product concept or the existing design system.
- Do not hide failures; report them clearly.
- Prefer clarity and safety over cleverness.
- If a requirement conflicts with a simpler implementation, choose the approach that preserves the stated product intent.

## AI handoff summary
When handing off to another AI, include:
1. What was changed
2. Why it was changed
3. Where the core logic lives
4. What still needs verification
5. Any environment constraints or known issues

## Final principle
The repo should be treated as a working product prototype with a defined identity. Future agents should optimize for product consistency, design fidelity, engineering stability, and evidence-based validation.
