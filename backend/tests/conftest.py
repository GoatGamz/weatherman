from datetime import date, timedelta
from unittest.mock import patch

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, create_engine
from sqlmodel.pool import StaticPool

from app import database

from app.main import app


@pytest.fixture
def client(monkeypatch):
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    monkeypatch.setattr(database, "engine", engine)
    with TestClient(app) as client:
        yield client
    engine.dispose()


@pytest.fixture
def upstream(monkeypatch):
    # Each fake response should reach the service unless testing caching itself.
    monkeypatch.setattr("app.services.open_meteo.CACHE_LIMIT", 0)
    monkeypatch.setattr("app.services.open_meteo._cache", {})
    with patch("httpx.AsyncClient.get") as get:
        get.return_value = httpx.Response(200, request=httpx.Request("GET", "https://example.org"))
        yield get


@pytest.fixture
def weather_api(upstream):
    def respond(url, *, params):
        request = httpx.Request("GET", url)
        if "geocoding" in url:
            results = [] if params["name"] == "missing" else [{
                "name": "London", "admin1": "England", "country": "United Kingdom",
                "latitude": 51.5, "longitude": -0.1,
            }]
            return httpx.Response(200, json={"results": results}, request=request)
        if "archive" in url:
            start = date.fromisoformat(params["start_date"])
            end = date.fromisoformat(params["end_date"])
        else:
            today = date(2026, 1, 10)
            start = today - timedelta(days=params["past_days"])
            end = today + timedelta(days=params["forecast_days"] - 1)
        dates = [start + timedelta(days=i) for i in range((end - start).days + 1)]
        daily = {
            "time": [d.isoformat() for d in dates],
            "temperature_2m_max": [d.year - 2000 for d in dates],
            "temperature_2m_min": [d.day for d in dates],
            "precipitation_sum": [d.day % 2 for d in dates],
            "weather_code": [d.year % 2 for d in dates],
        }
        return httpx.Response(200, json={"daily": daily}, request=request)

    upstream.side_effect = respond
    return upstream


@pytest.fixture
def trip_data(weather_api):
    return {"latitude": 0, "longitude": 0, "start_date": "2026-01-09", "end_date": "2026-01-10"}
