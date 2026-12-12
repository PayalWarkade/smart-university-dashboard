
from fastapi import FastAPI

app = FastAPI(
    title="Smart University Dashboard API",
    description="Backend API for Admin, Faculty and Students",
    version="1.0.0"
)

@app.get("/")
def home():
    return {
        "message": "Smart University Dashboard Backend is running!",
        "status": "success"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
