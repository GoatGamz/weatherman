"""Starts the FastAPI app. Run with: uvicorn app.main:app --reload"""
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.database import create_tables
from app.routes import locations, places, trips, weather


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_tables()
    yield


app = FastAPI(title="Weather App API", version="0.1.0", lifespan=lifespan)
app.include_router(trips.router)
app.include_router(locations.router)
app.include_router(places.router)
app.include_router(weather.router)


@app.get("/api/health")
def health():
    """Setup check: returns ok when the server is running."""
    return {"status": "ok"}
