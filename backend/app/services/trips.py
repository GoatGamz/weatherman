from fastapi import HTTPException
from sqlalchemy import func
from sqlmodel import Session, select

from app.models import Trip, TripDay, utc_now
from app.schemas import TripInput
from app.services.geocoding import search_locations
from app.services.trip_weather import trip_weather


def get_trip(session: Session, trip_id: int):
    trip = session.get(Trip, trip_id)
    if trip is None:
        raise HTTPException(404, "Trip not found.")
    return trip


async def save_trip(session: Session, data: TripInput, trip: Trip | None = None):
    if data.latitude is None:
        try:
            match = (await search_locations(data.location_name))[0]
        except HTTPException as exc:
            if exc.status_code == 404:
                raise HTTPException(422, "Location not found. Try another place.") from exc
            raise
        data.location_name = match.name
        data.region = match.region
        data.country = match.country
        data.latitude = match.latitude
        data.longitude = match.longitude
    elif not data.location_name:
        data.location_name = f"{data.latitude}, {data.longitude}"

    if trip is None:
        trip = Trip()
    if (trip.id is None or trip.latitude != data.latitude or trip.longitude != data.longitude
            or trip.start_date != data.start_date or trip.end_date != data.end_date):
        trip.days = await trip_weather(data.latitude, data.longitude, data.start_date, data.end_date)

    trip.sqlmodel_update(data.model_dump())
    trip.updated_at = utc_now()
    session.add(trip)
    session.commit()
    session.refresh(trip)
    return trip


def list_trips(session: Session):
    query = (
        select(
            Trip, func.avg(TripDay.temp_max), func.avg(TripDay.temp_min),
            func.count().filter(TripDay.precipitation_mm >= 1), func.count(),
            func.group_concat(TripDay.source.distinct()),
        )
        .join(TripDay)
        .group_by(Trip.id)
        .order_by(Trip.pinned.desc(), Trip.start_date, Trip.id)
    )
    return [
        {
            **trip.model_dump(), "avg_temp_max": high, "avg_temp_min": low,
            "rainy_days": rainy, "total_days": total,
            "sources": [s for s in ("recorded", "forecast", "typical") if s in sources.split(",")],
        }
        for trip, high, low, rainy, total, sources in session.exec(query)
    ]
