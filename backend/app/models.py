from datetime import date as Date, datetime, timezone

from sqlmodel import Field, Relationship, SQLModel


def utc_now():
    return datetime.now(timezone.utc)


class Trip(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    location_name: str
    region: str | None = None
    country: str | None = None
    latitude: float
    longitude: float
    start_date: Date
    end_date: Date
    time_outside: str
    pinned: bool = False
    created_at: datetime = Field(default_factory=utc_now)
    updated_at: datetime = Field(default_factory=utc_now)
    days: list["TripDay"] = Relationship(
        cascade_delete=True, sa_relationship_kwargs={"order_by": "TripDay.date"}
    )


class TripDay(SQLModel, table=True):
    __tablename__ = "trip_day"

    trip_id: int = Field(foreign_key="trip.id", primary_key=True)
    date: Date = Field(primary_key=True)
    temp_max: float
    temp_min: float
    precipitation_mm: float
    weather_code: int
    source: str


class SavedPlace(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    region: str | None = None
    country: str | None = None
    latitude: float
    longitude: float
    position: int
