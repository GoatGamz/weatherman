from datetime import date, datetime

from pydantic import BaseModel, FiniteFloat, model_validator

from app.services.open_meteo import fetch

URL = "https://api.open-meteo.com/v1/forecast"


class Hours(BaseModel):
    time: list[datetime]
    temperature_2m: list[FiniteFloat]
    weather_code: list[int]
    precipitation_probability: list[int | None]
    is_day: list[bool]

    @model_validator(mode="after")
    def check_hours(self):
        if any(len(values) != 24 for _, values in self):
            raise ValueError("Expected 24 hourly readings.")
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


async def get_hourly(lat, lon, units):
    data = await fetch(URL, {
        "latitude": lat, "longitude": lon, "temperature_unit": units, "timezone": "auto",
        "forecast_hours": 24,
        "hourly": "temperature_2m,weather_code,precipitation_probability,is_day",
    }, HourlyForecast)
    hours = data.hourly
    return [
        {"time": time, "temperature": hours.temperature_2m[i],
         "weather_code": hours.weather_code[i], "is_day": hours.is_day[i],
         "rain_chance": hours.precipitation_probability[i]}
        for i, time in enumerate(hours.time)
    ]


async def get_daily(lat, lon, units):
    data = await fetch(URL, {
        "latitude": lat, "longitude": lon, "temperature_unit": units, "timezone": "auto",
        "forecast_days": 10, "wind_speed_unit": "kmh", "precipitation_unit": "mm",
        "current": "uv_index,visibility,pressure_msl",
        "daily": "temperature_2m_max,temperature_2m_min,weather_code,"
                 "precipitation_probability_max,sunrise,sunset,uv_index_max,rain_sum,snowfall_sum,wind_gusts_10m_max",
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
             "weather_code": days.weather_code[i], "rain_chance": days.precipitation_probability_max[i]}
            for i, day in enumerate(days.time)
        ],
    }


POLLEN = ("alder", "birch", "grass", "mugwort", "olive", "ragweed")


class AirQuality(BaseModel):
    current: dict[str, FiniteFloat | str | None]


async def get_air_quality(lat, lon):
    data = await fetch("https://air-quality-api.open-meteo.com/v1/air-quality", {
        "latitude": lat, "longitude": lon,
        "current": ",".join(["us_aqi", *(f"{plant}_pollen" for plant in POLLEN)]),
    }, AirQuality)
    pollen = {}
    for plant in POLLEN:
        count = data.current.get(f"{plant}_pollen")
        if isinstance(count, float):
            pollen[plant] = count
    aqi = data.current.get("us_aqi")
    return {"us_aqi": round(aqi) if isinstance(aqi, float) else None, "pollen": pollen}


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
