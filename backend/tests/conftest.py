import secrets
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.core.database import Base, get_db, enable_sqlite_fk
from app.main import app
from app.seed import seed


@pytest.fixture
def demo_password():
    return secrets.token_urlsafe(24)


@pytest.fixture
def client(demo_password):
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    enable_sqlite_fk(engine)
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, expire_on_commit=False)
    with factory() as db:
        seed(db, demo_password)

    def override():
        with factory() as db:
            yield db

    app.dependency_overrides[get_db] = override
    try:
        yield TestClient(app)
    finally:
        app.dependency_overrides.clear()
        engine.dispose()


@pytest.fixture
def headers(client, demo_password):
    result = {}
    for role, email in {"admin":"neha", "agent":"arjun", "requester":"ravi", "other":"meera"}.items():
        response = client.post("/api/v1/auth/login", json={"email": email+"@example.com", "password": demo_password})
        assert response.status_code == 200
        result[role] = {"Authorization": "Bearer " + response.json()["access_token"]}
    return result
