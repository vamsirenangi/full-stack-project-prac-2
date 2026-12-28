from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import current_user, require_roles
from ..models import User
from ..schemas import TicketRead, TicketPage, TicketCreate, TicketPatch, CommentRead, CommentCreate, Status, Priority
from ..repositories import tickets as repo
from ..services import tickets as service

router = APIRouter(prefix="/tickets", tags=["tickets"])


@router.get("", response_model=TicketPage)
def list_tickets(search: str = Query("", max_length=160), status: Status | None = None, priority: Priority | None = None,
                 category_id: int | None = Query(None, gt=0), page: int = Query(1, ge=1),
                 page_size: int = Query(10, ge=1, le=100), user: User = Depends(current_user), db: Session = Depends(get_db)):
    return repo.list_tickets(db, user, search, status, priority, category_id, page, page_size)


@router.post("", response_model=TicketRead, status_code=201)
def create_ticket(payload: TicketCreate, user: User = Depends(current_user), db: Session = Depends(get_db)):
    return service.create_ticket(db, user, payload)


@router.get("/{ticket_id}", response_model=TicketRead)
def get_ticket(ticket_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    return service.require_ticket(db, user, ticket_id)


@router.patch("/{ticket_id}", response_model=TicketRead)
def patch_ticket(ticket_id: int, payload: TicketPatch, user: User = Depends(require_roles("agent", "admin")), db: Session = Depends(get_db)):
    return service.update_ticket(db, user, ticket_id, payload)


@router.get("/{ticket_id}/comments", response_model=list[CommentRead])
def list_comments(ticket_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    service.require_ticket(db, user, ticket_id)
    return repo.comments(db, ticket_id)


@router.post("/{ticket_id}/comments", response_model=CommentRead, status_code=201)
def add_comment(ticket_id: int, payload: CommentCreate, user: User = Depends(current_user), db: Session = Depends(get_db)):
    return service.add_comment(db, user, ticket_id, payload)
