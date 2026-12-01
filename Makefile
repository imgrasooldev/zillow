.PHONY: help up down backend-install backend-dev backend-test backend-lint backend-migrate web-install web-dev web-lint mobile-get mobile-test check

help:
	@echo "up / down              start or stop Postgres + Redis (Docker)"
	@echo "backend-install        install backend dependencies (uv)"
	@echo "backend-dev            run the API on http://localhost:8000"
	@echo "backend-test           run backend tests"
	@echo "backend-lint           ruff + pyright"
	@echo "backend-migrate        apply database migrations"
	@echo "web-install / web-dev  Next.js on http://localhost:3000"
	@echo "mobile-get / mobile-test  Flutter packages and tests"
	@echo "check                  everything CI runs"

up:
	docker compose up -d postgres redis

down:
	docker compose down

backend-install:
	cd apps/backend && uv sync

backend-dev:
	cd apps/backend && uv run uvicorn app.main:app --reload --port 8000

backend-test:
	cd apps/backend && uv run pytest

backend-lint:
	cd apps/backend && uv run ruff check . && uv run ruff format --check . && uv run pyright

backend-migrate:
	cd apps/backend && uv run alembic upgrade head

web-install:
	cd apps/web && npm ci

web-dev:
	cd apps/web && npm run dev

web-lint:
	cd apps/web && npm run lint && npx tsc --noEmit

mobile-get:
	cd apps/mobile && flutter pub get

mobile-test:
	cd apps/mobile && flutter analyze && flutter test

check: backend-lint backend-test web-lint mobile-test
