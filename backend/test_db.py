
from app.database import get_db_connection

try:
    connection = get_db_connection()

    print("Successfully connected to Supabase!")

    cursor = connection.cursor()
    cursor.execute("SELECT 1;")

    result = cursor.fetchone()
    print("Database test result:", result)

    cursor.close()
    connection.close()

    print("Database connection closed.")

except Exception as e:
    print("Database connection failed!")
    print("Error:", e)

