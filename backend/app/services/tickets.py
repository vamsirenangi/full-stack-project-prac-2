import json
from fastapi import HTTPException
from ..models import Ticket, Category, User, Comment, AuditEvent, now
from ..repositories import tickets as repo

TRANSITIONS = {
    "open": {"in_progress"},
    "in_progress": {"open", "resolved"},
    "resolved": {"in_progress", "closed"},
    "closed": set(),
}


def require_ticket(db, user, ticket_id):
    ticket = repo.get_ticket(db, user, ticket_id)
    if not ticket:
        raise HTTPException(404, "Ticket not found")
    return ticket


def audit(db, ticket, actor, action, detail):
    db.add(AuditEvent(ticket_id=ticket.id, actor_id=actor.id, action=action, detail=json.dumps(detail, sort_keys=True)))


def create_ticket(db, user, payload):
    if not db.get(Category, payload.category_id):
        raise HTTPException(400, "Category not found")
    ticket = Ticket(**payload.model_dump(), requester_id=user.id, status="open")
    db.add(ticket)
    db.flush()
    audit(db, ticket, user, "created", {"priority": ticket.priority})
    db.commit()
    return require_ticket(db, user, ticket.id)


def update_ticket(db, user, ticket_id, payload):
    ticket = require_ticket(db, user, ticket_id)
    updates = payload.model_dump(exclude_unset=True)
    next_status = updates.get("status", ticket.status)
    if next_status != ticket.status and next_status not in TRANSITIONS[ticket.status]:
        raise HTTPException(409, f"Cannot move {ticket.status} to {next_status}")
    if "assignee_id" in updates and updates["assignee_id"] is not None:
        assignee = db.get(User, updates["assignee_id"])
        if not assignee or not assignee.active or assignee.role not in ("agent", "admin"):
            raise HTTPException(400, "Assignee must be an active support team member")
    changes = {}
    for field, value in updates.items():
        previous = getattr(ticket, field)
        if previous != value:
            changes[field] = {"from": previous, "to": value}
            setattr(ticket, field, value)
    if changes:
        ticket.updated_at = now()
        audit(db, ticket, user, "updated", changes)
        db.commit()
        db.expire_all()
    return require_ticket(db, user, ticket_id)


def add_comment(db, user, ticket_id, payload):
    ticket = require_ticket(db, user, ticket_id)
    if ticket.status == "closed":
        raise HTTPException(409, "Closed tickets cannot receive comments")
    comment = Comment(ticket_id=ticket.id, author_id=user.id, body=payload.body)
    db.add(comment)
    ticket.updated_at = now()
    audit(db, ticket, user, "commented", {})
    db.commit()
    db.refresh(comment)
    return comment
