import os
import secrets
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
ENV_FILE = BACKEND_DIR / ".env"

if ENV_FILE.exists():
    load_dotenv(dotenv_path=ENV_FILE, override=False)


class Settings:
    """Application settings loaded from environment variables."""

    def __init__(self) -> None:
        self.APP_NAME: str = "Smart University Dashboard API"
        self.APP_VERSION: str = "2.0.0"
        self.ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")

        default_db = f"sqlite:///{(BACKEND_DIR / 'unismart.db').as_posix()}"
        self.DATABASE_URL: str = os.getenv("DATABASE_URL", default_db)

        secret = os.getenv("JWT_SECRET_KEY", "").strip()
        if not secret:
            if self.ENVIRONMENT.lower() == "production":
                raise RuntimeError("JWT_SECRET_KEY must be set in production.")
            secret = secrets.token_urlsafe(48)
        self.JWT_SECRET_KEY: str = secret

        self.JWT_ALGORITHM: str = "HS256"
        self.ACCESS_TOKEN_EXPIRE_MINUTES: int = int(
            os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "720")
        )

        raw_origins = os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173",
        )
        self.CORS_ORIGINS: list[str] = [
            origin.strip() for origin in raw_origins.split(",") if origin.strip()
        ]


settings = Settings()
