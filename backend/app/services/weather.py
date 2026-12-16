from typing import Literal

from pydantic import BaseModel, Field, FiniteFloat

from app.services.open_meteo import fetch

# WMO weather interpretation codes used by Open-Meteo.
CONDITIONS = {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Depositing rime fog",
    51: "Light drizzle", 53: "Moderate drizzle", 55: "Dense drizzle",
    56: "Light freezing drizzle", 57: "Dense freezing drizzle",
    61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
    66: "Light freezing rain", 67: "Heavy freezing rain",
    71: "Slight snowfall", 73: "Moderate snowfall", 75: "Heavy snowfall",
    77: "Snow grains",
    80: "Slight rain showers", 81: "Moderate rain showers", 82: "Violent rain showers",
    85: "Slight snow showers", 86: "Heavy snow showers",
    95: "Thunderstorm", 96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
}


class Current(BaseModel):
    temperature_2m: FiniteFloat
    apparent_temperature: FiniteFloat
    relative_humidity_2m: int = Field(ge=0, le=100)
    wind_speed_10m: FiniteFloat
    weather_code: int
    is_day: Literal[0, 1]


class Daily(BaseModel):
    temperature_2m_max: list[FiniteFloat] = Field(min_length=1)
    temperature_2m_min: list[FiniteFloat] = Field(min_length=1)


class Forecast(BaseModel):
    timezone: str = Field(min_length=1)
    current: Current
    daily: Daily


async def get_current_weather(lat: float, lon: float, units: str):
    fahrenheit = units == "fahrenheit"
    data = await fetch(
        "https://api.open-meteo.com/v1/forecast",
        {
            "latitude": lat,
            "longitude": lon,
            "current": ",".join(Current.model_fields),
            "daily": ",".join(Daily.model_fields),
            "forecast_days": 1,
            "timezone": "auto",
            "temperature_unit": units,
            "wind_speed_unit": "mph" if fahrenheit else "kmh",
        },
        Forecast,
    )
    current = data.current
    return {
        "temperature": current.temperature_2m,
        "feels_like": current.apparent_temperature,
        "humidity": current.relative_humidity_2m,
        "wind_speed": current.wind_speed_10m,
        "weather_code": current.weather_code,
        "condition": CONDITIONS.get(current.weather_code, "Unknown"),
        "is_day": bool(current.is_day),
        "high": data.daily.temperature_2m_max[0],
        "low": data.daily.temperature_2m_min[0],
        "timezone": data.timezone,
        "units": {
            "temperature": "°F" if fahrenheit else "°C",
            "wind_speed": "mph" if fahrenheit else "km/h",
            "humidity": "%",
        },
    }
