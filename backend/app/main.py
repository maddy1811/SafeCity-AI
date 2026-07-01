"""
main.py — FastAPI application entry point.

Run:
    uvicorn app.main:app --reload --port 8000

Swagger docs:
    http://localhost:8000/docs
"""
import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.exceptions import RequestValidationError

from app.config import settings
from app.database import connect_db, disconnect_db

# ── Routes ─────────────────────────────────────────────────────────────────
from app.routes.auth import router as auth_router
from app.routes.incidents import router as incidents_router
from app.routes.dashboard import router as dashboard_router
from app.routes.sos import router as sos_router
from app.routes.camera import router as camera_router
from app.routes.websocket import router as ws_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s — %(message)s",
)
logger = logging.getLogger(__name__)


# ── Lifespan (replaces on_event deprecated pattern) ────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown lifecycle hooks."""
    logger.info(f"🚀 Starting {settings.APP_NAME} v{settings.APP_VERSION}")

    # Ensure upload directory exists
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    for sub in ("evidence", "avatars", "camera"):
        os.makedirs(os.path.join(settings.UPLOAD_DIR, sub), exist_ok=True)

    await connect_db()
    logger.info("✅ Application ready.")
    yield
    await disconnect_db()
    logger.info("👋 Application shutdown complete.")


# ── App ────────────────────────────────────────────────────────────────────

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="SafeCity AI — Smart City Safety Backend API",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)


# ── CORS ───────────────────────────────────────────────────────────────────
# Allows your React frontend (localhost:5173) to call this API.
# In production, replace with your actual domain.

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,          # http://localhost:5173
        "http://localhost:3000",         # CRA fallback
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Static Files (uploaded evidence) ──────────────────────────────────────
# Serves /uploads/* at http://localhost:8000/uploads/<filename>
# So evidenceImages paths stored in MongoDB are directly loadable.

import os

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

app.mount(
    f"/{settings.UPLOAD_DIR}",
    StaticFiles(directory=settings.UPLOAD_DIR),
    name="uploads"
)


# ── Global Exception Handlers ──────────────────────────────────────────────

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Return structured validation errors instead of FastAPI's default 422."""
    errors = []
    for error in exc.errors():
        errors.append({
            "field": " → ".join(str(loc) for loc in error["loc"]),
            "message": error["msg"],
            "type": error["type"],
        })
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "success": False,
            "message": "Validation failed",
            "errors": errors,
            "data": None,
        },
    )


@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    """Catch-all — never crashes the server, always returns JSON."""
    logger.error(f"Unhandled exception on {request.method} {request.url}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "message": "An internal server error occurred.",
            "data": None,
        },
    )


# ── Routers ────────────────────────────────────────────────────────────────

app.include_router(auth_router)
app.include_router(incidents_router)
app.include_router(dashboard_router)
app.include_router(sos_router)
app.include_router(camera_router)
app.include_router(ws_router)


# ── Health Check ───────────────────────────────────────────────────────────

@app.get("/health", tags=["Health"])
async def health():
    """Quick liveness probe — returns 200 if the server is running."""
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }


@app.get("/", tags=["Root"])
async def root():
    return {
        "message": f"Welcome to {settings.APP_NAME} API",
        "version": settings.APP_VERSION,
        "docs": "/docs",
        "health": "/health",
    }
