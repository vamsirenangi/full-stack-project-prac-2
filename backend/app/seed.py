import os
from getpass import getpass
from datetime import timedelta
from sqlalchemy import select
from .core.database import SessionLocal
from .core.security import hash_password
from .models import User, Category, Ticket, Comment, AuditEvent, now

ACCOUNTS = [
    ("Neha Rao", "neha@example.com", "admin"),
    ("Arjun Mehta", "arjun@example.com", "agent"),
    ("Priya Reddy", "priya@example.com", "agent"),
    ("Ravi Kumar", "ravi@example.com", "requester"),
    ("Meera Shah", "meera@example.com", "requester"),
]
SUBJECTS = [
    ("VPN connection drops", "Network"), ("Laptop replacement request", "Hardware"),
    ("Dashboard access required", "Access"), ("Email delivery delayed", "Applications"),
    ("New starter account", "Access"), ("Wi-Fi intermittent", "Network"),
    ("Monitor flickering", "Hardware"), ("Reporting portal unavailable", "Applications"),
    ("Password reset guidance", "Access"), ("Shared printer offline", "Hardware"),
    ("Remote desktop latency", "Network"), ("Software installation request", "Applications"),
    ("Project folder permissions", "Access"), ("Headset not detected", "Hardware"),
    ("DNS resolution issue", "Network"), ("Expense portal error", "Applications"),
    ("Account provisioning", "Access"), ("Battery replacement", "Hardware"),
    ("Office network outage", "Network"), ("Calendar sync issue", "Applications"),
    ("Database read access", "Access"), ("Docking station issue", "Hardware"),
    ("Connection timeout", "Network"), ("SSO login loop", "Applications"),
]


def seed(db, password=None):
    if db.scalar(select(User.id).limit(1)):
        return
    password = password or os.getenv("DEMO_PASSWORD") or getpass("Choose a local demo password: ")
    if not password:
        raise ValueError("Demo password cannot be empty")
    users = [User(name=n, email=e, role=r, password_hash=hash_password(password), active=True) for n, e, r in ACCOUNTS]
    categories = {n: Category(name=n) for n in ("Network", "Hardware", "Applications", "Access")}
    db.add_all(users + list(categories.values()))
    db.flush()
    for i, (title, category) in enumerate(SUBJECTS):
        requester = users[3 + i % 2]
        status = ("open", "in_progress", "resolved", "closed")[(i // 2) % 4]
        ticket = Ticket(title=title, description=f"Internal support request: {title}. Please investigate and provide an update.",
                        category_id=categories[category].id, requester_id=requester.id,
                        assignee_id=users[1 + i % 2].id if status != "open" else None,
                        priority=("medium", "high", "low", "urgent")[(i // 3) % 4],
                        status=status, created_at=now()-timedelta(days=24-i), updated_at=now()-timedelta(days=24-i))
        db.add(ticket)
        db.flush()
        db.add(AuditEvent(ticket_id=ticket.id, actor_id=requester.id, action="created", detail="{}"))
        if i % 3 == 0:
            db.add(Comment(ticket_id=ticket.id, author_id=requester.id, body="Please share an update when available."))
    db.commit()


if __name__ == "__main__":
    with SessionLocal() as db:
        seed(db)
    print("Demo data ready (existing records were not overwritten).")
