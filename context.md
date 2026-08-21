# ConnecTricks Workspace Context

## Project Summary
ConnecTricks is a hackathon project for connecting student innovators with skilled trade fabricators through AI-powered project matching, escrow-backed project locks, and a premium spatial UI. The project targets both a mobile app and a desktop web experience.

### Core concept
- Student innovators bring software/firmware skills.
- Skilled trade fabricators bring manufacturing and fabrication capabilities.
- Clients want a fast, risk-managed hardware delivery pipeline.
- The platform matches both sides into micro-agencies and tracks milestones with escrow-style project locking.

## High-level architecture
- Mobile app: React Native + Expo Go in `mobile/`
- Desktop app: React front-end in `Desktop/frontend/`
- Backend: Python FastAPI service in `Desktop/backend/`
- Database: Supabase PostgreSQL with realtime support

## Main folders
- `PRD.md`: product requirements and product vision
- `DRD.md`: design requirements and spatial UI guidance
- `TRD.md`: technical requirements and architecture logic
- `Desktop/README.md`: desktop app instructions and setup notes
- `Desktop/backend/`: Python API and tests
- `Desktop/frontend/`: React web app
- `mobile/`: React Native mobile app
- `Desktop/test_reports/`: iteration reports and test results

## Tech stack
- Mobile: React Native, Expo, Supabase client, AsyncStorage, react-native-url-polyfill
- Desktop: React, Next.js-compatible frontend structure, Tailwind-like design tokens
- Backend: FastAPI, Python, pytest
- Data store: Supabase

## Current project state
The workspace contains a MVP-style prototype and design system for a hardware matchmaking platform. There are design docs, test artifacts, and frontend/mobile screens already scaffolded. The app is intended to look and feel like Apple VisionOS / Liquid Glass interfaces while remaining compatible with Expo Go and stable mobile rendering.

## Important product rules
- Keep the product aligned with the PRD, DRD, and TRD.
- Preserve the spatial glass aesthetic and liquid-light design language.
- Favor stable, low-risk React Native primitives over complex animations or heavy native APIs.
- Keep the mobile and desktop experiences visually consistent.
- Use Supabase client patterns already present in the repo rather than inventing new patterns.
- Respect the project status flow: open -> assigned -> completed.
- Escrow and milestone logic should remain consistent with the documented architecture.

## Development notes
- Root scripts are defined in `package.json`.
- The main desktop run command is: `npm --prefix Desktop/frontend start`
- The main mobile run command is: `npm --prefix mobile start`
- Backend tests live in `Desktop/backend/tests/` and can be run via pytest from that folder.

## What to avoid
- Do not remove the existing design intent just to simplify the UI.
- Do not introduce unstable native dependencies or heavy blur libraries that could break Expo Go.
- Do not bypass the documented architecture without justification.
- Do not make broad refactors unless the task specifically requires them.

## Working principle for AI agents
Treat the repo as a product prototype with documented requirements. The best behavior is to:
1. Understand the requirement from PRD/DRD/TRD first.
2. Make the smallest change that solves the issue.
3. Keep code consistent with the existing patterns.
4. Verify with the smallest relevant test or run command.
5. Keep documentation in sync when behavior changes.

## Quick references
- Product vision: `PRD.md`
- Design system: `DRD.md`
- Backend and technical architecture: `TRD.md`
- Root package scripts: `package.json`
- Desktop app: `Desktop/frontend/`
- Mobile app: `mobile/`
- Backend service: `Desktop/backend/`
