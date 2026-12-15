import argparse
import sys
from pathlib import Path

# Ensure backend root is on sys.path when executed directly
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import settings
from app.database import Base, SessionLocal, engine
from app.services.seed_service import seed_initial_data


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Initialize the UniSmart SQLite database and seed initial data."
    )
    parser.add_argument(
        "--reset",
        action="store_true",
        help="Drop all tables before creating and seeding (development only).",
    )
    args = parser.parse_args()

    if args.reset:
        if settings.ENVIRONMENT.lower() == "production":
            raise RuntimeError("Cannot reset database in production environment.")
        Base.metadata.drop_all(bind=engine)

    db = SessionLocal()
    try:
        seeded = seed_initial_data(db)
        if seeded:
            print("Database initialized and seeded successfully.")
        else:
            print("Database already initialized; existing records preserved.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
