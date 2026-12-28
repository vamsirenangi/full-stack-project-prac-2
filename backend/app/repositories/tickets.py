from sqlalchemy import select, func, or_
from sqlalchemy.orm import joinedload
from ..models import Ticket, Comment, AuditEvent


def scope(query, user):
    if user.role == "requester":
        return query.where(Ticket.requester_id == user.id)
    return query


def ticket_query():
    return select(Ticket).options(joinedload(Ticket.category), joinedload(Ticket.requester), joinedload(Ticket.assignee))


def get_ticket(db, user, ticket_id):
    return db.scalar(scope(ticket_query(), user).where(Ticket.id == ticket_id))


def list_tickets(db, user, search, status, priority, category_id, page, page_size):
    query = scope(ticket_query(), user)
    if search.strip():
        term = search.strip()
        query = query.where(or_(Ticket.title.icontains(term, autoescape=True), Ticket.description.icontains(term, autoescape=True)))
    if status:
        query = query.where(Ticket.status == status)
    if priority:
        query = query.where(Ticket.priority == priority)
    if category_id:
        query = query.where(Ticket.category_id == category_id)
    total = db.scalar(select(func.count()).select_from(query.order_by(None).subquery()))
    items = db.scalars(query.order_by(Ticket.updated_at.desc(), Ticket.id.desc()).offset((page - 1) * page_size).limit(page_size)).all()
    return {"items": items, "total": total, "page": page, "page_size": page_size}


def stats(db, user):
    pairs = db.execute(scope(select(Ticket.status, func.count(Ticket.id)), user).group_by(Ticket.status)).all()
    result = {name: 0 for name in ("open", "in_progress", "resolved", "closed")}
    result.update(dict(pairs))
    result["total"] = sum(result.values())
    result["urgent"] = db.scalar(scope(select(func.count(Ticket.id)), user).where(Ticket.priority == "urgent", Ticket.status.in_(["open", "in_progress"])))
    return result


def comments(db, ticket_id):
    return db.scalars(select(Comment).options(joinedload(Comment.author)).where(Comment.ticket_id == ticket_id).order_by(Comment.id)).all()


def audit_events(db, ticket_id=None):
    query = select(AuditEvent).options(joinedload(AuditEvent.actor))
    if ticket_id is not None:
        query = query.where(AuditEvent.ticket_id == ticket_id)
    return db.scalars(query.order_by(AuditEvent.id.desc()).limit(100)).all()
