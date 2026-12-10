# TaskCampus

[![CI](https://github.com/Dev-DsC/gestion-de-tareas-app/actions/workflows/ci.yml/badge.svg)](https://github.com/Dev-DsC/gestion-de-tareas-app/actions/workflows/ci.yml)
![Python](https://img.shields.io/badge/python-3.13-3776AB?logo=python&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-5-3178C6?logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

A small task manager for students, built as a full-stack portfolio project with security as the main design constraint. Each user has a private account and sees only their own tasks.

Version 2 is a rewrite of an earlier academic prototype. The first version worked but had the usual beginner flaws (stored XSS, an exposed debugger, no users). The [Security](#security) section lists each one and how this version fixes it.

![Dashboard](docs/screenshots/dashboard.png)

## Features

- Register, log in, log out, with Argon2 password hashing and a signed session cookie.
- Task CRUD scoped to the current user: title, description, subject, due date, priority, status.
- Filters (status, priority, subject, due range, overdue), text search, sorting and pagination.
- Summary cards: totals by status and overdue count.
- Inline validation errors from the API, loading and error states, keyboard accessible UI.
- One command to run everything: PostgreSQL, API, and an nginx-served SPA.

## Stack

| Layer | Tools |
| --- | --- |
| API | Flask 3 (app factory, blueprints, service layer), SQLAlchemy 2, Alembic (Flask-Migrate), Pydantic v2, Flask-Login, Flask-WTF (CSRF), Flask-Limiter, argon2-cffi, gunicorn |
| Database | PostgreSQL 17 (Docker), SQLite for tests |
| Frontend | TypeScript, Vite, Tailwind CSS, no framework |
| Tests | pytest + coverage, vitest + jsdom, Ruff, `tsc --noEmit` |
| Infra | Docker Compose, nginx, GitHub Actions |

## Architecture

```mermaid
flowchart LR
    Browser -->|"HTTP :8080"| Nginx["web (nginx)<br/>static SPA + CSP headers"]
    Nginx -->|"/api/* (same origin)"| API["api (gunicorn + Flask)"]
    API --> DB[("db (PostgreSQL 17)")]
    subgraph API internals
        direction TB
        BP["Blueprints<br/>auth, tasks, health"] --> SVC["Services<br/>auth, tasks"] --> ORM["SQLAlchemy models"]
        BP --> SCH["Pydantic schemas"]
    end
```

The browser only talks to nginx. nginx serves the built SPA and proxies `/api` to the API container, so everything is same origin and CORS is not needed (and not installed). The API port is not published on the host. More detail in [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Security

Every flaw in v1 and what replaced it:

| v1 flaw | Risk | v2 fix |
| --- | --- | --- |
| `innerHTML` with user fields in the task list and summary | Stored XSS: a task title like `<img src=x onerror=...>` ran in every viewer's browser | All content is built with DOM APIs and `textContent` (see `frontend/src/dom.ts`). A vitest test renders a hostile title and asserts it appears as text. nginx also sends a strict CSP (`script-src 'self'`). |
| `app.run(host="0.0.0.0", debug=True)` | The Werkzeug debugger allows remote code execution and was reachable from the network | No `debug` in code. Production runs under gunicorn as a non-root user; unknown `APP_ENV` values fall back to production settings. |
| `CORS(app)` open to all origins | Any website could call the API from a visitor's browser | flask-cors removed. Same-origin by design: Vite proxy in dev, nginx in Docker. A test asserts no `Access-Control-*` headers. |
| Mass assignment (`{**payload, "id": ...}`) | Clients could set any field, including ids | Pydantic schemas with `extra="forbid"` and an explicit field list. Unknown fields return 422; `user_id`, `id` and timestamps are never client-writable. |
| No users: everyone shared every task | No privacy at all | Accounts, and every task query includes `user_id`. Another user's task returns 404, identical to a missing one. Tested with two users. |
| `backend/data/tareas.json` tracked in git | Data and a persistence format in version control | Removed. Data lives in PostgreSQL; `.gitignore` covers local databases and `.env`. |
| Spec-kit scaffolding and prompts committed | Noise in a public repo | Removed from the tree and ignored. |
| No CSRF protection (nothing to protect yet) | Cookie sessions are exposed to cross-site requests | Flask-WTF `CSRFProtect` on every state-changing request, token in the `X-CSRFToken` header, issued by `GET /api/auth/csrf`. Token rotates on login and logout. |

Other controls:

- Passwords: Argon2id, minimum 10 characters, maximum 128. Login returns the same 401 for an unknown email and a wrong password, and spends comparable time on both.
- Sessions: `HttpOnly`, `SameSite=Lax`, `Secure` in production, 7 day lifetime, session cleared on login and logout, Flask-Login `strong` session protection.
- Config: `SECRET_KEY` is required in production and must be at least 32 characters, otherwise the app refuses to start. Nothing secret is hardcoded.
- Rate limiting: Flask-Limiter on login (10/minute) and register (5/hour), keyed on the client IP as seen through nginx.
- Headers: CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Cache-Control: no-store` on API responses, HSTS when served over HTTPS.
- Input limits: 64 KB request bodies, length limits on every field, enum validation, strict ISO dates, escaped `LIKE` wildcards in search.
- Errors: one JSON format, and unhandled exceptions return a generic 500 without internals.

Known trade-offs are listed under [Design decisions](#design-decisions).

## Getting started

### Docker

```bash
cp .env.example .env
# set POSTGRES_PASSWORD and SECRET_KEY (python -c "import secrets; print(secrets.token_hex(32))")
docker compose up -d --build
```

Open http://localhost:8080. PostgreSQL is exposed on `127.0.0.1:5442` only, so it will not clash with a local instance on 5432. The `api` container runs `flask db upgrade` and then gunicorn. Stop with `docker compose down` (add `-v` to delete the data volume).

The default setup serves plain HTTP, so cookies are not marked `Secure`. Behind HTTPS, set `COOKIE_SECURE=true`.

### Local development

Backend (Python 3.13+):

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
export FLASK_APP=wsgi.py APP_ENV=development        # SQLite file by default
flask db upgrade
flask run --debug                                    # http://127.0.0.1:5000
```

Frontend (Node 22+):

```bash
cd frontend
npm install
npm run dev                                          # http://localhost:5173, proxies /api
```

## API summary

All routes are under `/api`. State-changing requests need the `X-CSRFToken` header. Full reference with examples in [docs/API.md](docs/API.md).

| Method | Path | Description |
| --- | --- | --- |
| GET | `/health` | Liveness and database check |
| GET | `/auth/csrf` | Get a CSRF token |
| POST | `/auth/register` | Create an account and log in |
| POST | `/auth/login` | Log in |
| POST | `/auth/logout` | Log out |
| GET | `/auth/me` | Current user |
| GET | `/tasks` | List with filters, search, sort, pagination |
| POST | `/tasks` | Create |
| GET | `/tasks/summary` | Counts by status and overdue |
| GET / PATCH / DELETE | `/tasks/<id>` | Read, update, delete (own tasks only) |

Errors always look like `{"error": {"code": "...", "message": "...", "details": {"field": "..."}}}`.

## Testing

```bash
cd backend && pytest                       # 70 tests, 98% line+branch coverage
cd frontend && npx vitest run --coverage   # 43 tests, about 98% statement coverage
cd backend && ruff check . && ruff format --check .
cd frontend && npx tsc --noEmit
```

- Backend: integration tests through the Flask test client covering the auth flow, CSRF rejection and token rotation, rate limiting, user isolation (A vs B), validation, mass-assignment attempts, filters, sorting, pagination, security headers, production config checks and Alembic upgrade/downgrade.
- Frontend: API client (CSRF header, token refresh and retry, error mapping), rendering of hostile content as text, form and auth views with inline errors, filtering, pagination and delete flow.
- CI runs both suites, Ruff and the type check on every push.

## Design decisions

- **Flask with a service layer.** Routes parse input and shape output; services hold queries and rules. It keeps ownership checks in one place.
- **Session cookie plus CSRF token instead of JWT.** The app is same-origin, so `HttpOnly` cookies keep credentials away from JavaScript. CSRF is handled explicitly with a header token.
- **PATCH only for updates.** One partial-update schema, no ambiguity about missing fields.
- **Registration reveals whether an email exists** (409). Hiding it would need email verification, which is out of scope. It is rate limited.
- **One gunicorn worker with threads.** The default rate limiter storage is in memory and per process. Point `RATELIMIT_STORAGE_URI` at Redis before adding workers.
- **No frontend framework.** The UI is small; a typed DOM helper and a few view modules are enough and make the no-`innerHTML` rule easy to audit.
- **English in code, API and UI.** The v1 field names were Spanish.

## Roadmap

- Redis-backed rate limiting and multiple workers
- Email verification and password reset
- Account lockout or CAPTCHA after repeated failures
- Task tags and recurring tasks
- End-to-end tests with Playwright

## Author

Dalton Cornejo, [GitHub](https://github.com/Dev-DsC), [LinkedIn](https://www.linkedin.com/in/dalton-cornejo/).

## License

MIT. See [LICENSE](LICENSE).
