from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session
from ..core.security import current_user, require_roles
from ..core.database import get_db
from ..models import Category, User
from ..schemas import CategoryRead, UserRead, AuditRead, Dashboard
from ..repositories import tickets as repo

router = APIRouter(tags=["organization"])


@router.get("/categories", response_model=list[CategoryRead])
def categories(user: User = Depends(current_user), db: Session = Depends(get_db)):
    return db.scalars(select(Category).order_by(Category.name)).all()


@router.get("/agents", response_model=list[UserRead])
def agents(user: User = Depends(require_roles("agent", "admin")), db: Session = Depends(get_db)):
    return db.scalars(select(User).where(User.active, User.role.in_(["agent", "admin"])).order_by(User.name)).all()


@router.get("/dashboard", response_model=Dashboard)
def dashboard(user: User = Depends(current_user), db: Session = Depends(get_db)):
    return repo.stats(db, user)


@router.get("/audit", response_model=list[AuditRead])
def audit(ticket_id: int | None = None, user: User = Depends(require_roles("admin")), db: Session = Depends(get_db)):
    return repo.audit_events(db, ticket_id)
