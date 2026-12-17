from typing import Annotated

from fastapi import APIRouter, Depends
from sqlmodel import Session

from app.database import get_session
from app.schemas import TripDetail, TripInput, TripSummary
from app.services.trips import get_trip, list_trips, save_trip

router = APIRouter(prefix="/api/trips", tags=["Trips"])
Database = Annotated[Session, Depends(get_session)]


@router.post("", response_model=TripDetail, status_code=201)
async def create_trip(data: TripInput, session: Database):
    return await save_trip(session, data)


@router.get("", response_model=list[TripSummary])
def read_trips(session: Database):
    return list_trips(session)


@router.get("/{trip_id}", response_model=TripDetail)
def read_trip(trip_id: int, session: Database):
    return get_trip(session, trip_id)


@router.put("/{trip_id}", response_model=TripDetail)
async def update_trip(trip_id: int, data: TripInput, session: Database):
    return await save_trip(session, data, get_trip(session, trip_id))


@router.delete("/{trip_id}", status_code=204)
def delete_trip(trip_id: int, session: Database):
    session.delete(get_trip(session, trip_id))
    session.commit()
