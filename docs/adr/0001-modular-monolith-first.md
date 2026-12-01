# ADR 0001: Start as a modular monolith

- Status: accepted
- Date: 2026-12-02

## Context

The target architecture is microservices-ready, but the team is small and Phase 1 must ship in
months. Separate services, Kubernetes, Kafka and sharding add cost and slow us down before we
have the traffic that needs them.

## Decision

- One FastAPI backend (`apps/backend`) split into business modules under `app/modules/`.
- Each module has `domain`, `application`, `infrastructure` and `presentation` layers and exposes
  only `public.py` to the rest of the app. No module reads another module's tables.
- One Next.js web app (public, account, agent and admin areas by role) and one Flutter app.
- PostgreSQL + PostGIS, Redis, S3 + CDN, ECS. OpenSearch, the AI service and workers arrive in
  Phase 2.
- `services/` is reserved; a module moves there only when load or team size justifies it.

## Consequences

- Fast to build, test and deploy; one database migration path.
- Module boundaries must be enforced in review (and later by import-linter in CI) so the split
  into services stays possible.
