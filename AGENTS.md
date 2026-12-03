# AGENTS.md — PMD

Instructions for AI coding sessions working in this repository. Read this first.

## What PMD is

PMD (Project Management Dashboard) is a workspace-based project management web app: workspaces,
teams, roles, projects, assignments, comments, an audit log, and GDPR export/erasure.

**It is a demo.** Live frontend: <https://pmd.olamov.com> (Vercel). API:
<https://api-pmd.olamov.com> (a Raspberry Pi behind a Cloudflare Tunnel). Part of Olamov.

**The demo is live** (since 2026-11-27, owner's decision). It is bounded on purpose: demo
workspaces expire after 7 days, and accounts, workspaces, uploads and request sizes are capped
(see the `PMD_LIMITS_*` / `PMD_UPLOADS_*` settings in `docker-compose.pi.yml`). If the API does
not answer, the auth screens show a "demo — backend is offline" notice. Start/stop only through
`./scripts/pi/demo.sh` in `~/projects/pmd` (runbook: `.scratch/2026-12-03-pi-operations.md`, local only), and only when the owner asks.

## Stack and layout

| Path | What |
| --- | --- |
| `backend/pmd-backend/` | Spring Boot 4, Java 21, Maven (`mvnw`). Packages under `com.pmd.*` by domain (`auth`, `workspace`, `project`, `audit`, `privacy`, `upload`, …). |
| `frontend/pmd-frontend/` | React 19 + TypeScript + Vite, npm (`package-lock.json`). |
| `docs/` | Runbooks and architecture notes. `docs/legal/` holds the live Terms and Privacy Policy. |
| `scripts/` | Windows dev helpers (`.ps1`/`.bat`) and `scripts/pi/admin-mode.sh`. |
| `.scratch/` | Gitignored working files (plans, notes, rescued archives). See its `README.md`. |

Database: MongoDB. **Production is pinned to `mongo:4.4.18`** — the last version that runs on the
Pi 4's ARMv8.0 CPU (5.0+ needs ARMv8.2 atomics and crashes). Dev and CI use `mongo:7`. Keep every
query and aggregation compatible with a 4.4 server; there are no transactions (standalone mongod).

## Architecture in production

```
browser → pmd.olamov.com (Vercel: static SPA only)
browser → api-pmd.olamov.com (VITE_API_BASE_URL; CORS + credentials) → Cloudflare
              → host Cloudflare Tunnel on the Pi → backend on 127.0.0.1:8080 → Mongo (internal network)
```

The Pi runs one host-level Cloudflare Tunnel for all projects; it maps `api-pmd.olamov.com` to
`http://localhost:8080`. The compose files define no tunnel service of their own.

The SPA calls the API host directly rather than through a Vercel rewrite, so `CF-Connecting-IP`
is each visitor's own IP and the per-IP rate limits work per visitor (through a rewrite every
visitor arrived as Vercel's egress IP). That needs: `VITE_API_BASE_URL` in Vercel, the API host in
CSP `connect-src`, `PMD_ALLOWED_ORIGINS` set to the SPA origin, and the CSRF cookie on the shared
parent domain (`PMD_AUTH_CSRF_COOKIE_DOMAIN`). Stored images go through `resolveAssetUrl`, which
sends only `/uploads/...` to the API host.

## Running it locally

```bash
docker compose -f docker-compose.deps.yml up -d        # mongo:7 + mailhog
cd backend/pmd-backend && ./mvnw spring-boot:run        # profile "local" by default, port 8080
cd frontend/pmd-frontend && npm ci && npm run dev       # http://localhost:5173
```

The Vite dev server proxies `/api`, `/actuator` and `/uploads` to the backend port
(`PMD_BACKEND_PORT`, else `.runtime/backend-port.txt`, else 8080). The Windows launcher
`scripts/pmd.bat` (PMD Control) wraps the same steps.

## Checks before committing

```bash
cd frontend/pmd-frontend && npm run lint && npm run typecheck && npm run test
cd backend/pmd-backend && ./mvnw test   # integration tests need Mongo on localhost:27017
```

Backend integration tests share a persistent local Mongo; drop the `pmd` database first for a run
that matches CI. CI (`.github/workflows/ci.yml`) runs compose validation, frontend lint/test and
backend tests. `release.yml` builds and pushes `ghcr.io/wannabexaker/pmd-backend` (`:latest` and `:<sha>`)
on every push to `main`; it does not deploy to the Pi. Vercel builds the frontend itself.

## Deploying to the Pi

`docker-compose.pi.yml` in this repo is the source of truth. It fixes the project name
(`name: pmd`) and reads secrets from a `.env` next to it, which compose loads by itself.

On the Pi it lives in `~/projects/pmd` with one `.env` (chmod 600). The backend image is pinned
by `PMD_BACKEND_TAG` (a commit sha). To ship a new backend build: push to `main`, wait for the
Release workflow, set the new sha in the Pi's `.env`, run `./scripts/pi/demo.sh up`. Anything run
on the Pi needs the owner's yes.

The Pi's kernel has no memory cgroup, so `mem_limit` is ignored there; memory is bounded by the
fixed JVM heap in `JAVA_OPTS` and the WiredTiger cache size. Never switch `JAVA_OPTS` back to a
percentage. The old `~/pmd` folder is kept as a fallback, along with a pre-move dump.

Platform admin is granted on demand with `scripts/pi/admin-mode.sh on|off|status`.

## Things that bite

- **Indexes come only from `DatabaseMigrationRunner`.** The custom `MongoTemplate` disables
  annotation-driven index creation, so `@Indexed` does nothing. Add new indexes as a new migration.
- **`docs/legal/*.md` is user-visible.** The `/terms` and `/privacy` pages import it at build time
  (`?raw`). No internal notes or `[TO BE …]` markers in those files; internal notes go in
  `.scratch/2026-12-03-legal-notes.md` (local only). The frontend Docker image therefore builds from the repo root.
- **CSP lives in two places** — `frontend/pmd-frontend/vercel.json` and `nginx.conf`. Keep them in
  lockstep; `img-src` must allow `blob:` or avatar cropping breaks.
- **Deploy stacks fail fast on missing secrets** (`${VAR:?}`). A new required variable must also be
  added to the compose validation step in `ci.yml` and to the `.env*.example` files.
- Comment attachments are disabled (`PMD_UPLOADS_ATTACHMENTS_ENABLED=false`) and uploads are
  rate-limited per account — the Pi's SD card is the constraint.

## Rules

- **No `Co-Authored-By` or "Generated with" lines** in commits or PR descriptions. One commit per fix.
- Working files go in `.scratch/`, never in the repo root.
- Never print secrets (`.env*`, JWT secret, hash salt, tunnel token) to output or commit them.
- Destructive production actions — wiping data, restarting services — only when the owner
  explicitly asks for that specific action.
- The owner writes in Greek: reply in Greek, keep code and technical terms in English.

## Further reading

In the repo: `docs/error-contract.md` (the API error envelope and codes).

Local only (gitignored `.scratch/`, on the owner's machine): `2026-12-03-pi-operations.md` (Pi
runbook: layout, start/stop, updates, backups), `2026-12-03-legal-notes.md` (internal notes behind
the Terms and Privacy Policy), `2026-12-03-db-runbook.md`, `2026-12-03-deploy-olamov.md` (the go-live
runbook) and `2026-11-20-from-netsentry-proposed-fixes.md` (the shared direction for all projects).
