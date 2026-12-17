import asyncio
from collections import defaultdict
from datetime import date, timedelta
from statistics import mean, mode

from fastapi import HTTPException
from pydantic import BaseModel, FiniteFloat, model_validator

from app.models import TripDay
from app.services.open_meteo import fetch

ARCHIVE = "https://archive-api.open-meteo.com/v1/archive"
FORECAST = "https://api.open-meteo.com/v1/forecast"
DAY = timedelta(days=1)
RECENT_DAYS = 7


class Daily(BaseModel):
    time: list[date]
    temperature_2m_max: list[FiniteFloat | None]
    temperature_2m_min: list[FiniteFloat | None]
    precipitation_sum: list[FiniteFloat | None]
    weather_code: list[int | None]

    @model_validator(mode="after")
    def check_lengths(self):
        if any(len(values) != len(self.time) for _, values in self):
            raise ValueError("Incomplete daily weather series.")
        if any(b <= a for a, b in zip(self.time, self.time[1:])):
            raise ValueError("Weather dates must be in ascending order.")
        return self

    def readings(self):
        rows = {}
        for i, day in enumerate(self.time):
            values = (self.temperature_2m_max[i], self.temperature_2m_min[i],
                      self.precipitation_sum[i], self.weather_code[i])
            if None not in values:
                rows[day] = values
        return rows


class Weather(BaseModel):
    daily: Daily


def date_range(start, end):
    return [start + i * DAY for i in range((end - start).days + 1)]


def incomplete():
    return HTTPException(502, "Weather service returned incomplete daily data.")


async def archive(params, start, end):
    data = await fetch(ARCHIVE, {
        **params, "start_date": start.isoformat(), "end_date": end.isoformat(),
    }, Weather)
    return data.daily.readings()


async def typical_weather(params, dates, year):
    # Group adjacent dates across New Year too. Skip Feb 29 in non-leap years.
    samples = defaultdict(list)
    historical = []
    for y in range(year - 10, year):
        for day in dates:
            try:
                past = day.replace(year=y)
            except ValueError:
                continue
            historical.append(past)
            samples[day].append(past)

    windows = []
    for past in sorted(historical):
        if windows and past - windows[-1][1] <= 2 * DAY:
            windows[-1] = (windows[-1][0], past)
        else:
            windows.append((past, past))

    readings = {}
    for i in range(0, len(windows), 3):
        batch = windows[i:i + 3]
        for result in await asyncio.gather(*(archive(params, a, b) for a, b in batch)):
            readings.update(result)

    averages = {}
    for day in dates:
        # mode chooses the first tied code, so use newest observations first.
        rows = [readings.get(d) for d in reversed(samples[day])]
        if not rows or None in rows:
            raise incomplete()
        highs, lows, rain, codes = zip(*rows)
        averages[day] = (mean(highs), mean(lows), mean(rain), mode(codes))
    return averages


async def trip_weather(lat, lon, start, end):
    params = {
        "latitude": lat, "longitude": lon, "timezone": "auto",
        "temperature_unit": "celsius", "precipitation_unit": "mm",
        "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code",
    }
    # The forecast's daily dates use the destination's local calendar.
    forecast = await fetch(FORECAST, {
        **params, "past_days": RECENT_DAYS, "forecast_days": 16,
    }, Weather)
    times = forecast.daily.time
    # The seven past dates anchor today even if forecast dates are missing.
    if len(times) < RECENT_DAYS or times[RECENT_DAYS - 1] - times[0] != (RECENT_DAYS - 1) * DAY:
        raise incomplete()
    today = times[RECENT_DAYS - 1] + DAY
    dates = date_range(start, end)
    available = forecast.daily.readings()

    recorded = {}
    if start < today:
        past_end = min(end, today - DAY)
        recorded = await archive(params, start, past_end)
        # Recent dates may not be published in the archive yet.
        for day in date_range(max(start, today - RECENT_DAYS * DAY), past_end):
            if day not in recorded and day in available:
                recorded[day] = available[day]

    predicted = {
        day: available[day] for day in dates
        if today <= day < today + 16 * DAY and day in available
    }
    # Some models return fewer days or null values near the horizon.
    missing = [day for day in dates if day >= today and day not in predicted]
    typical = await typical_weather(params, missing, today.year) if missing else {}

    readings = {**recorded, **predicted, **typical}
    days = []
    for day in dates:
        if day not in readings:
            raise incomplete()
        high, low, rain, code = readings[day]
        if day < today:
            source = "recorded"
        elif day in predicted:
            source = "forecast"
        else:
            source = "typical"
        days.append(TripDay(date=day, temp_max=high, temp_min=low,
                            precipitation_mm=rain, weather_code=code, source=source))
    return days


async def history(lat, lon, start, end, units):
    if start.year < 1940 or end < start or (end - start).days > 30:
        raise HTTPException(422, "Choose up to 31 days from 1940 onward.")
    readings = await archive({
        "latitude": lat, "longitude": lon, "timezone": "auto",
        "temperature_unit": units, "precipitation_unit": "mm",
        "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code",
    }, start, end)
    return {
        day.isoformat(): {"high": high, "low": low, "precipitation_mm": rain, "weather_code": code}
        for day, (high, low, rain, code) in readings.items()
    }
