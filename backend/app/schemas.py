from datetime import date, datetime, timezone
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_serializer, model_validator

Source = Literal["recorded", "forecast", "typical"]


class TripInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    location_name: str | None = None
    region: str | None = None
    country: str | None = None
    latitude: float | None = Field(None, ge=-90, le=90)
    longitude: float | None = Field(None, ge=-180, le=180)
    start_date: date
    end_date: date
    time_outside: Literal["outside", "mix", "inside"] = "mix"
    pinned: bool = False

    @model_validator(mode="after")
    def validate_trip(self):
        if self.end_date < self.start_date:
            raise ValueError("End date must be on or after start date.")
        if (self.end_date - self.start_date).days >= 30:
            raise ValueError("A trip cannot exceed 30 days.")
        if self.start_date.year < 1940 or self.end_date.year > 2100:
            raise ValueError("Dates must be between 1940-01-01 and 2100-12-31.")
        if (self.latitude is None) != (self.longitude is None):
            raise ValueError("Provide both latitude and longitude.")
        if self.latitude is None and not self.location_name:
            raise ValueError("Provide a location name or coordinates.")
        return self


class DayOutput(BaseModel):
    date: date
    temp_max: float
    temp_min: float
    precipitation_mm: float
    weather_code: int
    source: Source

    @field_serializer("temp_max", "temp_min", "precipitation_mm")
    def round_weather(self, value: float) -> float:
        return round(value, 1)


class SavedTrip(TripInput):
    id: int
    location_name: str
    latitude: float
    longitude: float
    created_at: datetime
    updated_at: datetime

    @field_serializer("created_at", "updated_at")
    def utc_timestamp(self, value):
        # SQLite returns our UTC timestamps without timezone information.
        return value.replace(tzinfo=timezone.utc)


class TripDetail(SavedTrip):
    days: list[DayOutput]


class TripSummary(SavedTrip):
    avg_temp_max: float
    avg_temp_min: float
    rainy_days: int
    total_days: int
    sources: list[Source]

    @field_serializer("avg_temp_max", "avg_temp_min")
    def round_averages(self, value: float) -> float:
        return round(value, 1)
