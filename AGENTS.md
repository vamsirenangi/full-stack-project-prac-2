# Repository instructions for coding assistants

- Treat each ticket as a focused change; do not implement unrelated enhancements or fix future tickets proactively.
- Read README.md and docs/business-rules.md for context. Inspect actual code and describe the implementation plan before editing if requested.
- Preserve the router → service → repository boundaries and Pydantic contracts. Enforce authorization on the backend; UI gating is not security.
- Use shared Axios service functions and existing React UI patterns. Handle loading, empty, error and unauthorized cases.
- Include Alembic migrations for schema changes, and tests for business rules and access boundaries. Never change tests merely to make an incorrect implementation pass.
- Do not print or commit tokens, passwords, local database files or other secrets. Use fictional data.
- Run relevant backend tests and frontend build; distinguish executed checks from planned checks.
- Make commits/PRs only when requested; do not merge without approval.
