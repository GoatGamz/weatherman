"""Starts the FastAPI app. Run with: uvicorn app.main:app --reload"""
from fastapi import FastAPI

from app.routes import locations, weather

app = FastAPI(title="Weather App API", version="0.1.0")
app.include_router(locations.router)
app.include_router(weather.router)


@app.get("/api/health")
def health():
    """Setup check: returns ok when the server is running."""
    return {"status": "ok"}
