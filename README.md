# Basera

Property listing platform for the UAE, Saudi Arabia, Pakistan and the USA: buy, rent, new
projects, plots, agents and estimates. Listings only, no trading.

## Branches

| Branch | What it holds |
|---|---|
| `main` | The real platform: backend, web and mobile (this monorepo) |
| `design` | Clickable UI/UX prototype (3 designs), live at https://zillow-self.vercel.app |

Project notes and decisions for the team: [`memory.md`](memory.md).

## Repository

```
apps/
  backend/     Python + FastAPI modular monolith (Basera API)
  web/         Next.js + TypeScript (website; account, agent and admin areas by role)
  mobile/      Flutter + Dart (Basera app)
services/      reserved for services split out later (ai, search, notifications, media)
packages/
  design-tokens/   colours and fonts shared by web and mobile
  api-contracts/   OpenAPI snapshots and generated clients (next)
infrastructure/    Docker, Terraform, monitoring (next)
docs/              architecture, ADRs, API, runbooks
```

Phase 1 plan and decisions: [`docs/adr`](docs/adr).

## Quick start

Requirements: Python 3.12+, [uv](https://docs.astral.sh/uv/), Node 24, Flutter 3.41+, Docker
(for Postgres and Redis).

```bash
cp .env.example .env

# API without a database (demo listings for all 4 countries)
cd apps/backend && uv sync
BASERA_STORAGE=memory BASERA_SEED_DEMO_DATA=true uv run uvicorn app.main:app --reload

# API with Postgres + PostGIS
docker compose up -d postgres redis
cd apps/backend && uv run alembic upgrade head && uv run uvicorn app.main:app --reload

# Web on http://localhost:3000
cd apps/web && npm ci && npm run dev

# Mobile (Android emulator reaches the API at 10.0.2.2)
cd apps/mobile && flutter pub get && flutter run
```

API docs: http://localhost:8000/docs

## Checks

`make check` runs what CI runs: ruff, pyright and pytest (backend), eslint, tsc and build (web),
dart format, flutter analyze and flutter test (mobile).

## Rules

- No business logic in API routes; routes call one use case.
- Modules talk through `public.py` only; no cross-module database access.
- Money is `Decimal` with a currency; sizes convert exactly between sqft, sqm, marla and kanal.
- Errors are RFC 9457 Problem Details; every request has an `X-Request-ID`.
- No secrets in code; settings come from `BASERA_*` environment variables.
