# Basera — project memory

Zillow / Zameen / Bayut jaisa **property listing platform** (sirf listings: buy, rent, new projects,
plots, agents, estimates). Trading / order book / bid-ask bilkul nahi. UI English, 4 mulk: UAE, KSA,
Pakistan, USA.

Last updated: 2026-12-02

---

## 1. Abhi ka haal

- **GitHub repo "zillow" (public) — do branches:**
  - `design` — clickable UI/UX prototype (static HTML/JS, sample data), 3 designs: Souk Red,
    Oasis Green, Cobalt Market. Design ka kaam yahin.
  - `main` — asal development (neeche monorepo). Templates `main` mein nahi hain.
- **Vercel** (https://zillow-self.vercel.app) abhi templates dikhata hai. `main` ke
  `vercel.json` mein main ki deployment band hai (`git.deploymentEnabled.main = false`), is liye
  main ka push live site nahi badalta. Templates ko live update karna ho to Vercel project ki
  Production Branch `design` karni hogi (dashboard → Settings → Environments / Git).
- Local: development `D:\basera` (remote = zillow, branch `main`). Purana prototype folder
  `D:\digital_karobar_pos\property-global-app` ab sirf reference / docs ke liye.
- **Monorepo (main):** `apps/backend` (FastAPI modular monolith, properties module
  poora: domain → application → infrastructure → presentation; RFC 9457 errors, request id,
  security headers, cursor pagination, Decimal money, sqft/sqm/marla/kanal, listing lifecycle,
  Postgres + in-memory repo, Alembic + PostGIS migration), `apps/web` (Next.js 16, feature-first,
  listings page API se), `apps/mobile` (Flutter, Riverpod + Dio + GoRouter, feature-first).
  CI (.github/workflows/ci.yml), design tokens (Cobalt / Souk Red / Oasis Green), ADR 0001.
  Is computer par Docker nahi, is liye Postgres local nahi chala; `BASERA_STORAGE=memory
  BASERA_SEED_DEMO_DATA=true` se demo data ke saath chalta hai. uv user Python mein install hai
  (`%APPDATA%\Python\Python314\Scripts\uv.exe`).
- Documents (PDF): `D:\digital_karobar_pos\property-global-app\docs\` aur `docs\source\` (HTML
  source). Abhi: `Basera-Portals-and-Apps.pdf`. Repo public hai, is liye yeh push nahi hote.
- **Authentication (2026-12-02, main par):** `users` + `authentication` modules. Email +
  password (Argon2id), phone OTP (6 digit, 5 min, 5 tries, hash mein), JWT access 15 min,
  refresh token rotation + reuse detection (poori family revoke), logout, `/auth/me`. Roles:
  buyer / owner / agent / admin (admin sign-up par nahi). Listings: banane ke liye owner / agent /
  admin; approve / reject sirf admin; baqi status sirf poster. Rate limit abhi in-memory
  (Redis baad mein). SMS abhi `LogSmsSender` (asal provider baqi). Migration 0002. 45 tests.
- **Web UI qaida (owner, 2026-12-02): "ditto UI"** — web ki har screen design branch ke
  prototype jaisi hu-ba-hu banani hai, har block aur style. Bunyaad **Souk Red** (`1-souk-red.html`,
  prototype `V===1`); Cobalt nahi (pehle ghalti se Cobalt bana tha, owner ne 2026-12-02 ko badalwaya).
  Prototype ka CSS `apps/web/src/styles/prototype.css` mein usi class naam ke saath port hai
  (`.btn`, `.seg`, `.x-auth`, `.vbar/.h1/.cbar/.tb12`, `.ft`, home `.hero/.cntry/.bn/.mos/.rates`...); naya page banate waqt pehle
  `git show origin/design:core/<file>` se asal markup dekh kar copy karna.
- **Web auth (2026-12-02):** `(auth)` route group (header/footer nahi, prototype jaisa poori
  screen): `/login` (Email / Mobile tabs, social buttons "coming soon", Keep me signed in = asal),
  `/verify` (6 dabbe, resend 30s; phone httpOnly cookie `basera_otp` mein, URL mein nahi),
  `/register` (role tiles), `/forgot` (email reset abhi nahi, mobile code ka raasta). Tokens
  httpOnly cookies (`basera_at`, `basera_rt`); `src/proxy.ts` refresh + `/account` guard. `(site)`
  group par Souk Red header/footer; ban'ne wale sections `[...section]` "Coming soon" page.
  Next 16 notes: cookies Suspense ke andar; PPR mein bina-JS form POST khaali page deta hai, is
  liye auth buttons hydration tak disabled (`useHydrated`). Chhupe browser pane mein rAF band
  hota hai, Suspense wala hissa hydrate nahi hota — UI test owner ke Chrome mein karna.
- **Home + search (2026-12-02):** Souk Red ditto, asal API listings. Mulk `?country=` se cookie
  `basera_cc` (proxy; prefetch par nahi). Ghar ki tasveer `art.js` ka TS port
  (`features/properties/art`), map `mapSVG` ka port, area ke map points prototype data se
  (`features/properties/market.ts`). Backend `GET /listings?sort=newest|price_asc|price_desc`
  (cursor mein price). Jo data backend mein nahi (badges, views, price dropped, recently sold,
  news, agents) woh block abhi nahi dikhate ya "coming soon"; bank rates "Sample figures" likh kar.
- **Property page (2026-12-02):** `/listings/[id]` Souk Red ditto (gallery, price, facts, monthly
  cost sample bank rates se, price history, similar homes, tour box, contact box). Prototype CSS
  `.prop` ke andar scoped (home `.tabs` / search `.crumb` se takrao na ho). Tour booking, contact,
  save/hide abhi "coming soon"; share chalta hai.
- **Post Ad flow (2026-12-02):** `/sell` (Souk Red 4 steps + live preview) → listing draft banti hai
  aur foran `in_review`; `/my-properties` (overview + My listings, submit / mark sold) aur `/admin`
  (Listing verification: approve / reject). Ab koi bhi signed-in user ad laga sakta hai (sirf
  owner/agent ki pabandi hata di). API: `GET /listings/mine`, `GET /listings/review` (admin),
  `GET /listings/{id}` poster aur admin ko draft bhi dikhata hai; listing mein `description` aur
  `reference` (permit / plot no.), migration 0003. Pehla admin: `BASERA_BOOTSTRAP_ADMIN_EMAIL` +
  `BASERA_BOOTSTRAP_ADMIN_PASSWORD` (startup par banta / promote hota hai). Photo upload, boost
  plans, leads abhi "coming soon".
- **Photo upload (2026-12-02):** browser photo ko 2000px JPEG tak chhota karta hai (`PhotoPicker`),
  API (`POST /listings/{id}/photos`, `DELETE .../{photo_id}`, `POST .../{photo_id}/cover`) Pillow
  se check karke WebP + thumbnail (640px) banati hai aur EXIF / GPS hata deti hai. Storage port
  `ObjectStorage` (`app/infrastructure/storage`): abhi `LocalDiskStorage` (`.media/`, dev mein
  API `/media` serve karti hai), aage S3 + CDN isi port par. Table `listing_photos`, migration
  0004. Cards, gallery, search map, tables mein asal photo (warna drawing). Photos manage:
  `/my-properties/photos/[id]`. Next config: server action / proxy body limit 40mb.
- Baqi: account page ditto nahi; agent licence aur newsletter fields (backend mein nahi).
  Agla kaam: S3 storage, saved homes / alerts, account page, Redis rate limiter,
  SMS provider, pehla admin banane ki command, agents / agencies aur leads.

---

## 2. Target architecture (owner ka document, mukhtasar)

**Stack:** Python + FastAPI (backend), Next.js + TypeScript (web), Flutter + Dart (mobile).
API-first, modular, cloud-native, AI-ready, horizontally scalable.

**Patterns:** modular monolith (microservices-ready), Clean Architecture, DDD, Hexagonal
(ports/adapters), feature-first, event-driven, stateless, CQRS jahan zaroori, transactional outbox,
repository + unit of work, DI, multi-tenant ready, configuration-driven, backward compatible.

**Repo (monorepo):** `apps/` (backend, web, admin-portal, agent-portal, mobile, agent-mobile),
`services/` (ai, search, notification, media, analytics — future scaling ke liye reserved),
`packages/` (api-contracts, shared-types, design-system, design-tokens, configurations,
generated-clients), `infrastructure/` (docker, terraform, kubernetes, networking, monitoring,
security, backups), `data/`, `tests/` (contract, e2e, performance, security, resilience), `docs/`
(architecture, api, database, adr, security, runbooks), `.github/workflows`.

**Backend:** `app/` → core (config, security, exceptions, logging, telemetry, permissions,
feature_flags), middleware (auth, rate limit, request/correlation id, security headers, logging,
timeout, exception handler), modules (authentication, users, properties, agencies, locations,
search, payments, subscriptions, messaging, notifications, analytics, media, administration),
infrastructure (db, cache, messaging, storage, search, email, sms, push, external APIs, AI
providers), shared, workers, api (v1, internal, webhooks, health).
Har module: `domain/` (entities, value objects, aggregates, repositories, services, events,
policies, specifications) → `application/` (use cases, commands, queries, handlers, dto) →
`infrastructure/` (persistence, integrations, adapters) → `presentation/` (api/v1 routes,
requests, responses) + `public.py`.

**API:** REST + OpenAPI, URL versioning, RFC 9457 errors, cursor pagination, filtering/sorting,
sparse fields, bulk ops, payload/response limits, timeouts, idempotency keys, ETags, contract tests,
auto-generated TS + Flutter clients, webhooks (signature, replay protection).
**Gateway:** single entry, auth, distributed rate limit, WAF, bot/DDoS protection, CORS, quotas.
**Rate limiting:** Redis (token bucket / sliding window) per IP / user / device / key / endpoint /
tenant / plan; login, OTP, reset, search, upload, WebSocket aur AI token throttling; 429 +
Retry-After.

**Auth:** OAuth 2.0 / OIDC, short-lived tokens, refresh rotation + reuse detection, MFA, TOTP,
passkeys, passwordless, social, SSO, PKCE (mobile), secure cookies (web), Argon2id, device
sessions, audit trail.
**Authorization:** RBAC + ABAC + permissions, object/field/organization/tenant level,
default-deny, least privilege, separation of duties.

**Data:** PostgreSQL + PostGIS + pgvector, SQLAlchemy 2 + Alembic, PgBouncer, read replicas,
indexes (composite / partial / GIN / GiST), optimistic locking, UUIDv7, UTC, Decimal money,
partitioning jahan zaroori, soft delete, PITR, zero-downtime migrations (expand-and-contract),
RLS jahan zaroori.
**Cache:** Redis multi-layer, cache-aside, SWR, event invalidation, stampede/penetration/avalanche
protection, TTL jitter.
**Search:** OpenSearch — full-text, geo, semantic + hybrid, facets, autocomplete, typo tolerance,
synonyms, async indexing, aliases, zero-downtime reindex.
**Events / jobs:** RabbitMQ, outbox + inbox, schema versioning, idempotent consumers, DLQ, retries
with backoff + jitter, Saga (future), Kafka (future). Celery: priority queues, scheduled, AI and
media workers, timeouts, retry limits.
**Real-time:** WebSocket + SSE, Redis Pub/Sub, presence, heartbeat, reconnection, horizontal
scaling.
**AI:** alag AI service, multi-provider (OpenAI / Anthropic / Google / local), model routing +
fallback, prompt versioning, structured output validation, RAG + hybrid retrieval, guardrails,
prompt-injection protection, PII redaction, per-user quotas, cost monitoring, model registry
(MLflow), drift detection, A/B testing.
**Security:** Zero Trust, OWASP Top 10 / API / ASVS, CSP, HSTS, encryption at rest + field level,
secrets manager + rotation, signed URLs, malware scanning, SAST / DAST, SBOM, audit logs.
**Media:** S3 + CDN, presigned / multipart / resumable uploads, WebP / AVIF, thumbnails, video
transcoding, malware scan.
**Web (Next.js):** App Router, RSC, SSR / SSG / ISR, TanStack Query, Zustand, Zod, React Hook
Form, generated clients, WCAG 2.2 AA, i18n + RTL, PWA, SEO (sitemaps, canonical, structured data),
Core Web Vitals.
**Mobile (Flutter):** feature-first clean architecture, Riverpod, Dio, GoRouter, Freezed, Drift,
secure storage, token refresh, offline queue + sync, deep links, push, remote config, feature
flags, force update, flavors (dev / staging / prod), crash reporting.
**Infra / DevOps:** AWS, Terraform, Docker, ECS / Fargate first (Kubernetes later), VPC, ALB,
auto scaling, managed Postgres / Redis / OpenSearch / MQ, multi-AZ. GitHub Actions, trunk-based,
protected branches, conventional commits, semver, blue-green / canary, auto rollback, preview envs.
**Observability:** OpenTelemetry, Prometheus, Grafana, Loki, Tempo, Sentry, SLI / SLO / error
budgets, structured JSON logs with PII masking.
**Testing:** test pyramid, Pytest, Vitest + Playwright, k6, contract tests, Testcontainers,
security, accessibility, AI evaluation.
**Global:** multi-language, RTL, multi-currency, timezones, country rules, metric / imperial,
data residency readiness. **Privacy:** consent, data minimization, export / delete, GDPR-ready.

**Non-negotiable rules:** controllers mein business logic nahi; presentation se direct DB nahi;
cross-module DB access nahi; secrets code mein nahi; unversioned public API nahi; unlimited
requests / queries / retries / AI tokens nahi; external call bina timeout nahi; async handler mein
blocking I/O nahi; heavy AI primary API workers mein nahi; logs mein sensitive data nahi; private
storage public nahi; bina validation input nahi; bina authorization critical kaam nahi; bina
idempotency critical async kaam nahi; bina automated verification production deploy nahi; bina
recovery plan destructive migration nahi; bina monitoring critical infra nahi; bina restore test
backup nahi; bina migration plan breaking API change nahi; premature microservices / sharding /
Kubernetes nahi; bina wajah complexity nahi.

---

## 3. Suggestions (Claude, 2026-12-01) — architecture ko behtar banane ke liye

Raaye: reference ke taur par 8/10, execution plan ke taur par 5/10 — kyunki priority / phases nahi.

1. **Phases lagayein** (har item par Phase 1 / 2 / 3 label):
   - Phase 1 (MVP, 0–6 mahine): FastAPI modular monolith, Postgres + PostGIS, Redis, S3 + CDN,
     Next.js web (public + account + agent + admin ek app mein roles se), **ek** Flutter app,
     managed auth, Sentry, GitHub Actions, ECS. Search shuru mein Postgres FTS + PostGIS bhi chal
     sakta hai.
   - Phase 2: OpenSearch, background workers, AI service, pgvector, product analytics, alag
     Agent app.
   - Phase 3 (sirf zaroorat par): Kafka, ClickHouse, Kubernetes, multi-region, alag services.
   - Scale targets numbers mein likhein (listings, QPS, P95 latency) taake complexity ka jawaz ho.
2. **Property domain modules jo missing hain:**
   - Listing lifecycle: draft → review → live → expired / sold / rented, moderation queue.
   - Trust & Safety: duplicate detection (image perceptual hash, address match), fake number /
     fraud scoring, mulk ki verification (DLD permit / Trakheesi, REGA licence, Pakistan mein
     society record / CNIC), agent KYC, reports aur bans.
   - Agency feed import: XML / CSV feeds, USA ke liye RESO / MLS.
   - Leads: call tracking numbers, WhatsApp click tracking, lead routing, attribution.
   - Monetization: listing quota / credits, Featured / Hot inventory, subscriptions, VAT / GST
     invoices.
   - Maps: vector tiles (PostGIS + Martin / pg_tileserv), clustering; Plot Finder ke liye society
     GIS.
   - AVM (estimate) + Price Index: data sources, ML pipeline, accuracy tracking.
   - Country rules: marla / kanal / sqm, saalana kiraya + cheques, currency, tax.
3. **SEO alag section:** programmatic city / area / type pages, faceted URL canonical rules,
   sitemap index sharding, ISR, structured data — traffic ka asal zariya.
4. **Banane ke bajaye khareedein:** auth (Keycloak / Auth0 / Cognito), image transforms
   (imgproxy / CDN), shuru mein managed observability (Grafana Cloud / Datadog).
5. **Technical tazaad theek karein:** Celery asyncio-native nahi (Taskiq / arq ya sync workers);
   RabbitMQ + Redis dono chahiye ya ek; FastAPI code-first OpenAPI vs "API-first" — ek chunein aur
   OpenAPI snapshot CI mein check karein; Postgres source of truth, OpenSearch outbox / CDC
   (Debezium) se sync.
6. **Data residency:** KSA PDPL aur UAE PDPL — AWS UAE (me-central-1) aur KSA local option pehle
   se plan karein.
7. **Monorepo tooling:** uv workspaces, Turborepo / pnpm, Flutter ke liye melos, CI path filters.
8. **Missing:** product analytics (PostHog / Amplitude) + A/B testing, news / guides ke liye
   headless CMS, notification preferences / quiet hours / de-dup, local payment gateways
   (JazzCash / Easypaisa / PayFast PK, Tap / PayTabs GCC, Stripe US).

---

## 4. Portals aur apps

### Web portals (Next.js)
| # | Portal | Kis ke liye | Kya hoga | Phase |
|---|---|---|---|---|
| 1 | **Basera website** | Buyers, renters, owners | Search + map, property pages, compare, Plot Finder, Price Index, calculators, estimate, agents, projects, market, news, AI search | 1 |
| 2 | **My Account** (website ke andar) | Har user | Saved homes / searches, alerts, chat, tours, rental applications, settings, verification | 1 |
| 3 | **My Properties / Owner dashboard** (website ke andar) | Owners, landlords | Free ads, ad management, leads, boost, Rental Manager (tenants, rent, maintenance), Coming soon | 1 |
| 4 | **Agent / Agency portal (Basera Pro)** | Agents, agencies | Listings (bulk + feed import), leads CRM, team, credits, boosts, analytics, profile + reviews | 1 (website mein role se), 2 (alag app) |
| 5 | **Developer portal** | Builders / developers | New projects, unit inventory, payment plans, construction updates, project leads | 2 |
| 6 | **Admin / Ops portal** | Basera team | Listing verification, moderation, Trust & Safety, users / agents KYC, complaints, billing, content, feature flags | 1 (basic), 2 (poora) |
| 7 | **Partner portal** | Banks, mortgage partners | Pre-approval leads, rates management, conversions | 3 |
| 8 | **Help Centre + CMS** | Users / content team | FAQs, guides, news (legal, tax, construction) — headless CMS se | 1–2 |

Internal tools (product nahi): Grafana / monitoring dashboards, analytics dashboards, API docs.

### Mobile apps (Flutter, iOS + Android)
| # | App | Kis ke liye | Phase |
|---|---|---|---|
| 1 | **Basera** | Buyers, renters, owners — search, map, saved, alerts, chat, tours, AI search, My Properties | 1 |
| 2 | **Basera Pro** | Agents / agencies — leads, listings, photo upload, chat, tours calendar, call tracking | 2 (Phase 1 mein Basera app ka "agent mode") |

### Backend
- **Basera API** (FastAPI modular monolith) + **workers** — Phase 1
- **Search indexer**, **AI service**, **notification / media services** — Phase 2 (zaroorat par
  alag)
