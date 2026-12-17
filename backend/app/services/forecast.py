from datetime import date, datetime

from fastapi import HTTPException
from pydantic import BaseModel, FiniteFloat, model_validator

from app.services.open_meteo import fetch

URL = "https://api.open-meteo.com/v1/forecast"


class Hours(BaseModel):
    apparent_temperature: list[FiniteFloat | None]
    relative_humidity_2m: list[FiniteFloat | None]
    wind_speed_10m: list[FiniteFloat | None]
    wind_direction_10m: list[FiniteFloat | None]
    wind_gusts_10m: list[FiniteFloat | None]
    uv_index: list[FiniteFloat | None]
    visibility: list[FiniteFloat | None]
    pressure_msl: list[FiniteFloat | None]
    precipitation: list[FiniteFloat | None]
    time: list[datetime]
    temperature_2m: list[FiniteFloat]
    weather_code: list[int]
    precipitation_probability: list[int | None]
    is_day: list[bool]

    @model_validator(mode="after")
    def check_hours(self):
        if any(len(values) != len(self.time) for _, values in self):
            raise ValueError("Inconsistent hourly readings.")
        return self


class HourlyForecast(BaseModel):
    hourly: Hours


class Days(BaseModel):
    time: list[date]
    temperature_2m_max: list[FiniteFloat]
    temperature_2m_min: list[FiniteFloat]
    weather_code: list[int]
    precipitation_probability_max: list[int | None]
    rain_sum: list[FiniteFloat | None]
    snowfall_sum: list[FiniteFloat | None]
    wind_gusts_10m_max: list[FiniteFloat | None]
    wind_speed_10m_max: list[FiniteFloat | None]
    uv_index_max: list[FiniteFloat | None] | None = None
    sunrise: list[datetime | None]
    sunset: list[datetime | None]

    @model_validator(mode="after")
    def check_days(self):
        if any(values is not None and len(values) != 10 for _, values in self):
            raise ValueError("Expected 10 daily readings.")
        return self


class Details(BaseModel):
    uv_index: FiniteFloat | None
    visibility: FiniteFloat | None
    pressure_msl: FiniteFloat | None


class DailyForecast(BaseModel):
    daily: Days
    current: Details


async def get_hourly(lat, lon, units, include_past=False, date=None):
    params = {
        "latitude": lat, "longitude": lon, "temperature_unit": units, "timezone": "auto",
        "wind_speed_unit": "mph" if units == "fahrenheit" else "kmh",
        "hourly": ",".join(field for field in Hours.model_fields if field != "time"),
    }
    if date:
        params.update(start_date=date, end_date=date)
    else:
        params.update(forecast_hours=24, past_hours=24 if include_past else 0)
    data = await fetch(URL, params, HourlyForecast)
    hours = data.hourly
    if date and len(hours.time) == 48:
        selected = [i for i, time in enumerate(hours.time) if time.date().isoformat() == date]
        hours = Hours.model_validate({name: [values[i] for i in selected] for name, values in hours})
    if len(hours.time) != (24 if date else 48 if include_past else 24):
        raise HTTPException(502, "Hourly weather is temporarily unavailable.")
    names = {"temperature_2m": "temperature", "precipitation_probability": "rain_chance"}
    return [{names.get(key, key): values[i] for key, values in hours}
            for i in range(len(hours.time))]


async def get_daily(lat, lon, units):
    data = await fetch(URL, {
        "latitude": lat, "longitude": lon, "temperature_unit": units, "timezone": "auto",
        "forecast_days": 10, "wind_speed_unit": "kmh", "precipitation_unit": "mm",
        "current": "uv_index,visibility,pressure_msl",
        "daily": "temperature_2m_max,temperature_2m_min,weather_code,"
                 "precipitation_probability_max,sunrise,sunset,uv_index_max,rain_sum,precipitation_sum,snowfall_sum,wind_gusts_10m_max,wind_speed_10m_max",
    }, DailyForecast)
    days = data.daily
    return {
        "rain_mm": days.rain_sum[0], "snow_cm": days.snowfall_sum[0],
        "gust_kmh": days.wind_gusts_10m_max[0],
        "uv_by_date": dict(zip(days.time, days.uv_index_max or [])),
        "sunrise": days.sunrise[0], "sunset": days.sunset[0],
        "uv_index": data.current.uv_index,
        "visibility_m": data.current.visibility,
        "pressure_hpa": data.current.pressure_msl,
        "days": [
            {"date": day, "high": days.temperature_2m_max[i], "low": days.temperature_2m_min[i],
             "weather_code": days.weather_code[i], "rain_chance": days.precipitation_probability_max[i],
             "wind_speed_10m_max": days.wind_speed_10m_max[i], "wind_gusts_10m_max": days.wind_gusts_10m_max[i],
             "uv_index_max": (days.uv_index_max or [None] * 10)[i], "sunrise": days.sunrise[i], "sunset": days.sunset[i],
             "precipitation_sum": days.rain_sum[i]}
            for i, day in enumerate(days.time)
        ],
    }


POLLEN = ("alder", "birch", "grass", "mugwort", "olive", "ragweed")


class AirHours(BaseModel):
    time: list[datetime]
    us_aqi: list[FiniteFloat | None]
    pollen: dict[str, list[FiniteFloat | None]] = {}

    @model_validator(mode="before")
    @classmethod
    def collect_pollen(cls, data):
        return {**data, "pollen": {k: v for k, v in data.items() if k.endswith("_pollen")}}


class AirQuality(BaseModel):
    hourly: AirHours | None = None
    current: dict[str, FiniteFloat | str | None]


async def get_air_quality(lat, lon):
    fields = ",".join(["us_aqi", *(f"{plant}_pollen" for plant in POLLEN)])
    data = await fetch("https://air-quality-api.open-meteo.com/v1/air-quality", {
        "latitude": lat, "longitude": lon,
        "current": fields, "hourly": fields, "timezone": "auto",
        "past_hours": 24, "forecast_hours": 24,
    }, AirQuality)
    pollen = {}
    for plant in POLLEN:
        count = data.current.get(f"{plant}_pollen")
        if isinstance(count, float):
            pollen[plant] = count
    aqi = data.current.get("us_aqi")
    result = {"us_aqi": round(aqi) if isinstance(aqi, float) else None, "pollen": pollen}
    if data.hourly:
        result["hours"] = []
        for i, (time, value) in enumerate(zip(data.hourly.time, data.hourly.us_aqi)):
            counts = [series[i] for series in data.hourly.pollen.values()
                      if i < len(series) and series[i] is not None]
            result["hours"].append({"time": time, "us_aqi": value,
                                    "pollen": sum(counts) if counts else None})
    return result


class QuarterHours(BaseModel):
    precipitation: list[FiniteFloat | None]


class RainForecast(BaseModel):
    minutely_15: QuarterHours


async def get_rain(lat, lon):
    result = await fetch(URL, {
        "latitude": lat, "longitude": lon, "minutely_15": "precipitation",
        "forecast_minutely_15": 5, "precipitation_unit": "mm",
    }, RainForecast)
    # Values are sums over the preceding quarter hour. Skip the completed interval.
    return result.minutely_15.precipitation[1:5]
