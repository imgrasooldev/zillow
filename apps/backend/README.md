# Basera API (FastAPI)

Modular monolith. Each business module lives in `app/modules/<name>/` with four layers:

| Layer | Folder | Rule |
|---|---|---|
| Domain | `domain/` | Entities, value objects, lifecycle rules. No FastAPI, no SQLAlchemy. |
| Application | `application/` | Use cases (commands and queries). Talks to the domain and to repository ports. |
| Infrastructure | `infrastructure/` | Database models, repositories, external adapters. |
| Presentation | `presentation/` | HTTP routes and request / response schemas. No business logic. |

Other modules import only from a module's `public.py`.

## Run

```bash
uv sync
# Without a database (demo data):
BASERA_STORAGE=memory BASERA_SEED_DEMO_DATA=true uv run uvicorn app.main:app --reload
# With Postgres (docker compose up -d from the repo root):
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

API docs: http://localhost:8000/docs · Health: `/health/live`, `/health/ready`

## Authentication

| Endpoint | What it does |
|---|---|
| `POST /api/v1/auth/register` | Email + password sign-up (role: buyer, owner or agent) |
| `POST /api/v1/auth/login` | Email + password sign-in |
| `POST /api/v1/auth/otp/request`, `/otp/verify` | Sign in (or sign up) with an SMS code |
| `POST /api/v1/auth/refresh` | New tokens; the old refresh token stops working |
| `POST /api/v1/auth/logout` | Ends the session on this device |
| `GET /api/v1/auth/me` | The signed-in user |

- Access tokens: JWT, 15 minutes. Send as `Authorization: Bearer <token>`.
- Refresh tokens: random, stored only as a hash, rotated on every use. If an old one is used
  again, every session in that chain is ended (stolen-token protection).
- Passwords: Argon2id. OTP: 6 digits, 5 minutes, 5 tries, stored as a hash.
- Rate limits: login 5 per email / 15 min, OTP 3 per phone / 10 min (in memory now; Redis next).
- Roles: buyer, owner, agent, admin. Only admins approve or reject listings; posters change
  their own listings. Admin cannot be chosen at sign-up.

## Checks

```bash
uv run ruff check . && uv run ruff format --check .
uv run pyright
uv run pytest
```
