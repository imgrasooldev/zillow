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

## Checks

```bash
uv run ruff check . && uv run ruff format --check .
uv run pyright
uv run pytest
```
