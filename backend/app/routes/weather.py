from typing import Literal

from fastapi import APIRouter, Query

from app.services.weather import get_current_weather

router = APIRouter()


@router.get("/api/weather/current")
async def current_weather(
    lat: float = Query(ge=-90, le=90),
    lon: float = Query(ge=-180, le=180),
    units: Literal["fahrenheit", "celsius"] = "fahrenheit",
):
    return await get_current_weather(lat, lon, units)
