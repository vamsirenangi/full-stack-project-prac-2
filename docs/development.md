# Engineering handbook

## Git onboarding

The archive deliberately contains no .git folder. From repo root:
```powershell
git init -b main
git add .
git commit -m "chore: import OpsDesk baseline"
git switch -c dev
```

Create an empty private GitHub repo. Add the remote and push both branches:
```powershell
git remote add origin https://github.com/YOUR_ACCOUNT/YOUR_REPO.git
git push -u origin main
git push -u origin dev
```

Start each ticket from updated dev, use a separate branch and PR against dev. Review the diff and CI checks before merging. Never commit demo DB files, node_modules, .venv, credentials or build output.

## Working with the coding assistant

Ask for analysis first, including architecture, affected modules, edge cases and a test plan. Confirm unclear business requirements with the ticket owner. Approve the plan before changes. Keep solutions minimal, reuse current patterns, review generated code, and test both successful and rejected requests.

PR template: ticket ID, requirement, changed files, reason for design, manual testing, automated test command/output, migration/deployment impact, limitations.

## Manual QA baseline

1. Sign in with a requester account and confirm only their tickets appear.
2. Create a ticket and add a comment. Confirm it persists after refresh.
3. Sign out; sign in as an agent. Confirm the new ticket is visible to the agent.
4. Set an assignee and move status through in progress, resolved, closed.
5. Sign in as the original requester; verify the new state and unavailable management controls.
6. Sign in as the other requester; verify the new ticket is absent and direct ticket URL is denied.
7. Sign in as admin; verify audit entries for the ticket operations.
8. Exercise keyword search + status + priority + category, and verify total and pagination.

Swagger: click Authorize and use the access token returned by POST /api/v1/auth/login (HTTP Bearer). Never share authorization tokens or personal credentials.

## Database changes

Modify models, then from backend run `python -m alembic revision --autogenerate -m "describe change"` using the venv interpreter. Review the generated migration before running it. Test upgrade and downgrade in a throwaway database; avoid destructive changes without approval. CI checks schema/model parity.

## Reset local data (destructive)

Stop backend. Back up or remove backend/opsdesk.db only if you intend to discard local edits. Run alembic upgrade head, then app.seed, then restart. Never use this workflow against a shared database.

## Known training limitations

The current project deliberately keeps the feature scope finite. Jira tickets will specify enhancements, defects or missing capabilities individually. Do not proactively implement unrelated features during onboarding. API tests use an isolated SQLite database and do not change your working data. CI runs migrations, API tests and frontend build, not browser-level tests.
