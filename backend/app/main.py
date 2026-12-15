"""Starts the FastAPI app. Run with: uvicorn app.main:app --reload"""
from fastapi import FastAPI

app = FastAPI(title="Weather App API", version="0.1.0")


@app.get("/api/health")
def health():
    """Setup check: returns ok when the server is running."""
    return {"status": "ok"}
