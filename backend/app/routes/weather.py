from datetime import date

from app.services.trip_weather import history
from typing import Literal

from fastapi import APIRouter, Query

from app.services.forecast import get_air_quality, get_daily, get_hourly, get_rain
from app.services.weather import get_current_weather

router = APIRouter()


@router.get("/api/weather/current")
async def current_weather(
    lat: float = Query(ge=-90, le=90),
    lon: float = Query(ge=-180, le=180),
    units: Literal["fahrenheit", "celsius"] = "fahrenheit",
):
    return await get_current_weather(lat, lon, units)


@router.get("/api/weather/hourly")
async def hourly_weather(
    include_past: bool = False,
    date: str | None = None,
    lat: float = Query(ge=-90, le=90),
    lon: float = Query(ge=-180, le=180),
    units: Literal["fahrenheit", "celsius"] = "fahrenheit",
):
    return await get_hourly(lat, lon, units, include_past, date)


@router.get("/api/weather/daily")
async def daily_weather(
    lat: float = Query(ge=-90, le=90),
    lon: float = Query(ge=-180, le=180),
    units: Literal["fahrenheit", "celsius"] = "fahrenheit",
):
    return await get_daily(lat, lon, units)


@router.get("/api/weather/air")
async def air_quality(lat: float = Query(ge=-90, le=90), lon: float = Query(ge=-180, le=180)):
    return await get_air_quality(lat, lon)


@router.get("/api/weather/history")
async def weather_history(
    start: date, end: date,
    lat: float = Query(ge=-90, le=90),
    lon: float = Query(ge=-180, le=180),
    units: Literal["fahrenheit", "celsius"] = "fahrenheit",
):
    return await history(lat, lon, start, end, units)


@router.get("/api/weather/rain")
async def rain(lat: float = Query(ge=-90, le=90), lon: float = Query(ge=-180, le=180)):
    return await get_rain(lat, lon)
