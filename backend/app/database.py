
import os
from pathlib import Path

import psycopg
from dotenv import load_dotenv

# Find the .env file in the backend folder
ENV_FILE = Path(__file__).resolve().parent.parent / ".env"

# Load environment variables
load_dotenv(dotenv_path=ENV_FILE, override=True)

# Get database URL
DATABASE_URL = os.getenv("DATABASE_URL")


def get_db_connection():

    if not DATABASE_URL:
        raise ValueError(
            f"DATABASE_URL not found. Checked file: {ENV_FILE}"
        )

    connection = psycopg.connect(DATABASE_URL)

    return connection
