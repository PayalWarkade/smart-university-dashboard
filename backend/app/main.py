from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.security import get_current_user
from app.database import SessionLocal
from app.models.user import User
from app.routes import (
    analytics,
    announcements,
    attendance,
    auth,
    departments,
    faculty,
    marks,
    risk,
    settings as settings_routes,
    students,
    subjects,
)
from app.schemas.auth import UserProfileResponse
from app.services.seed_service import create_tables, seed_initial_data


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Ensure SQLite tables exist and initial seed data is present on startup."""
    create_tables()
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for Admin, Faculty and Students using SQLite & JWT",
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Smart University Dashboard Backend is running!",
        "status": "success",
    }


@app.get("/health")
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "database": "sqlite",
    }


# Alias /auth/me alongside /api/auth/me
@app.get("/auth/me", response_model=UserProfileResponse, tags=["Authentication"])
def auth_me_alias(current_user: User = Depends(get_current_user)):
    """Return the currently authenticated user's profile."""
    return UserProfileResponse.model_validate(current_user)


app.include_router(auth.router)
app.include_router(students.router)
app.include_router(faculty.router)
app.include_router(departments.router)
app.include_router(subjects.router)
app.include_router(attendance.router)
app.include_router(marks.router)
app.include_router(announcements.router)
app.include_router(analytics.router)
app.include_router(risk.router)
app.include_router(settings_routes.router)
