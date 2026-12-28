# Business rules — Service Operations

## Actors and visibility

- Requester: may see and comment on their own tickets, and create new tickets. Direct API access to another requester's ticket returns 404.
- Agent: may see all tickets, create a ticket on their own behalf, assign tickets to active support team members, manage state/priority, and comment.
- Admin: same ticket capabilities as agent, plus read the latest audit events.
- Authentication and role checks are enforced on the API, not only by hiding UI actions.

## Status lifecycle

```text
open -> in_progress
in_progress -> open | resolved
resolved -> in_progress | closed
closed -> (terminal)
```

Moving to the current status is allowed. Illegal transitions return 409 Conflict. Closed tickets reject new comments. Assignment and priority editing are available to support staff. Only active agents and admins may be assignees; null unassigns the ticket.

## Core data entities

| Entity | Relationships |
| --- | --- |
| User | Requester or assignee for tickets; comment and audit actor |
| Category | One-to-many tickets |
| Ticket | Belongs to category and requester, optionally assignee |
| Comment | Belongs to a ticket and author |
| AuditEvent | Belongs to a ticket and actor |

Priority values: low, medium, high, urgent. Dashboard's urgent count covers only open and in-progress tickets. Timestamps are UTC (stored without offset in this baseline).

Ticket updates and their audit events are committed together. List responses return total rows after applying visible scope and filters; paging starts at 1. Search matches title and description case-insensitively. Recent audit history is limited to 100 events.

## HTTP conventions

- 200 successful reads/updates.
- 201 ticket/comment created.
- 400 invalid business reference.
- 401 missing/expired/invalid authentication.
- 403 valid identity lacks a role permission.
- 404 missing or out-of-scope ticket.
- 409 invalid state transition or comment on closed ticket.
- 422 malformed or invalid fields.
