# OpsDesk — Enterprise Service Operations

OpsDesk is a fictional internal IT service management platform. Employees request help; service agents triage, assign and resolve tickets; administrators inspect the audit history. This is an intentionally scoped enterprise-style training repository, with enough existing functionality to practise real maintenance tasks instead of building an app from scratch.

## Start locally (Windows, VS Code)

Prerequisites: Python 3.11 or 3.12, Node.js 22 LTS, Git. Open the extracted `opsdesk-enterprise` folder in VS Code. Two PowerShell terminals are required.

Terminal 1 — backend (from the repository root):

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m app.seed
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Use `py -3.11` instead if needed. You do not need to activate the environment. SQLite is created during the migration and the seed command adds only to an empty database.

Terminal 2 — frontend (from repository root):

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

- UI: http://localhost:5173
- OpenAPI: http://127.0.0.1:8000/docs
- Health: http://127.0.0.1:8000/api/health

On macOS/Linux, use `python3 -m venv .venv`, `.venv/bin/python` to run the commands and `npm` instead of `npm.cmd`.

## Demo accounts

These fictional accounts share the password chosen when you first run the seed command. Existing accounts keep their original password.

| Email | Role | Scope |
|---|---|---|
| neha@example.com | Admin | All tickets, assignment, status changes, audit |
| arjun@example.com | Agent | All tickets, assignment, status changes |
| priya@example.com | Agent | All tickets, assignment, status changes |
| ravi@example.com | Requester | Own tickets, create, comment |
| meera@example.com | Requester | Own tickets, create, comment |

Seed includes 24 tickets, 4 categories, 5 users and example comments and audit events. Demo seed is intentionally a snapshot rather than a replay of every historical workflow event.

For unattended setup, supply `DEMO_PASSWORD` through the environment. Otherwise the initial seed prompts for a password. The default JWT signing secret is generated on each backend process start unless `JWT_SECRET` is set. Restarting the server can invalidate an existing login; sign in again.

## Existing features

- Role-aware login and authenticated API endpoints, server-enforced authorization.
- Versioned REST API, validation and HTTP errors.
- Dashboard scoped to the current user.
- Ticket queue with keyword search, status/priority/category filters, count and server-side pagination.
- Ticket creation, agent/admin assignment, status/priority management.
- Comments with access checks; closed tickets cannot receive new comments.
- Append-only application audit events for newly created/updated/commented tickets.
- Request IDs in HTTP responses and structured request summary in server logs.
- Database constraints, indexes, Alembic migration, seed data.
- Isolated API tests, locked frontend dependencies and GitHub Actions CI.

## Architecture

```text
backend/
  app/
    api/             # FastAPI routers: auth, tickets, organization
    core/            # Configuration, SQLAlchemy sessions, JWT and role checks
    repositories/    # Data access, filtering and visibility scopes
    services/        # Workflow rules and transactional audit events
    models.py        # SQLAlchemy entities and constraints
    schemas.py       # Pydantic request/response contracts
    seed.py          # Fictional demo dataset
    main.py          # App configuration and logging
  alembic/           # Schema migrations
  tests/             # API and authorization regression tests
frontend/
  src/
    api/             # Axios client, endpoint wrappers
    components/      # Shared shell, badges, error/loading states
    pages/           # Dashboard, list/detail/create, login, audit
    Auth.jsx         # Auth state and session handling
    main.jsx         # Route declarations
  package-lock.json
docs/
  business-rules.md
  development.md
.github/workflows/ci.yml
AGENTS.md
```

Data flow: React page → Axios → /api/v1 router → service / repository → SQLAlchemy → database. Pydantic serializes response contracts; React renders scoped data. Vite proxies /api to the local FastAPI server.

## PostgreSQL (optional, not needed for onboarding)

SQLite is the default to keep Windows onboarding easy. SQLAlchemy and Alembic are also configured to use a PostgreSQL database via psycopg. If you have a running PostgreSQL server, create an empty local database named `opsdesk` and use your own credentials. In backend PowerShell terminal, before migration, set:

```powershell
$env:DATABASE_URL = "postgresql+psycopg://YOUR_USER:YOUR_PASSWORD@localhost:5432/opsdesk"
```

URL-encode special characters in credentials. Run the same migration and seed commands. Keep credentials out of Git. PostgreSQL mode is designed for portability but not verified against a running PostgreSQL instance in the creation environment.

## Verification

Backend (from backend folder):

```powershell
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m alembic check
```

Frontend (from frontend folder):

```powershell
npm.cmd run build
```

Manual QA scenarios and the team workflow are in [docs/development.md](docs/development.md). Domain rules are documented in [docs/business-rules.md](docs/business-rules.md).

## Training-only scope

This baseline is not a production deployment. It does not include SSO/MFA, token revocation/refresh, distributed rate limiting, production secrets management, HTTPS, deployment observability, backups, or automated frontend component tests. JWT is stored in sessionStorage for this local learning workflow. Do not expose the demo accounts or server to a public network. Dependencies should be reviewed and updated before any real deployment.
