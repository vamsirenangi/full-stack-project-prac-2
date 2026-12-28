import logging
import time
from uuid import uuid4
from fastapi import FastAPI, Request
from .api import auth, tickets, organization

app = FastAPI(title="OpsDesk Service Operations API", version="1.0.0")
logger = logging.getLogger("uvicorn.error")


@app.middleware("http")
async def request_log(request: Request, call_next):
    request_id = uuid4().hex
    start = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    logger.info("request_id=%s method=%s path=%s status=%s elapsed_ms=%.1f", request_id, request.method, request.url.path, response.status_code, (time.perf_counter()-start)*1000)
    return response


for router in (auth.router, tickets.router, organization.router):
    app.include_router(router, prefix="/api/v1")


@app.get("/api/health")
def health():
    return {"status": "ok"}
