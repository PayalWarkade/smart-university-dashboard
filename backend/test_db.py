from sqlalchemy import text

from app.database import SessionLocal
from app.services.seed_service import create_tables


def main() -> None:
    create_tables()
    db = SessionLocal()
    try:
        result = db.execute(text("SELECT 1")).scalar()
        print("Successfully connected to SQLite! Test result:", result)
    finally:
        db.close()


if __name__ == "__main__":
    main()
