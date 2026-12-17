from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlmodel import Session, select

from app.database import get_session
from app.models import SavedPlace

router = APIRouter(prefix="/api/places", tags=["Saved places"])
Database = Annotated[Session, Depends(get_session)]


class PlaceInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    name: str = Field(min_length=1, max_length=250)
    region: str | None = None
    country: str | None = None
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class PlaceUpdate(PlaceInput):
    position: int = Field(ge=0)


@router.get("")
def list_places(session: Database) -> list[SavedPlace]:
    return list(session.exec(select(SavedPlace).order_by(SavedPlace.position, SavedPlace.id)))


@router.get("/{place_id}")
def get_place(place_id: int, session: Database) -> SavedPlace:
    place = session.get(SavedPlace, place_id)
    if not place:
        raise HTTPException(404, "Saved place not found.")
    return place


def check_duplicate(places, data):
    if any(p.latitude == data.latitude and p.longitude == data.longitude for p in places):
        raise HTTPException(409, "This place is already saved.")


@router.post("", status_code=201)
def create_place(data: PlaceInput, session: Database) -> SavedPlace:
    places = list_places(session)
    check_duplicate(places, data)
    place = SavedPlace(**data.model_dump(), position=len(places))
    session.add(place)
    session.commit()
    session.refresh(place)
    return place


def save_order(session, places):
    for index, place in enumerate(places):
        place.position = index
    session.commit()


@router.put("/{place_id}")
def update_place(place_id: int, data: PlaceUpdate, session: Database) -> SavedPlace:
    place = get_place(place_id, session)
    others = [p for p in list_places(session) if p.id != place_id]
    check_duplicate(others, data)
    if data.position > len(others):
        raise HTTPException(422, "Invalid place position.")
    place.sqlmodel_update(data.model_dump())
    others.insert(data.position, place)
    save_order(session, others)
    session.refresh(place)
    return place


@router.delete("/{place_id}", status_code=204)
def delete_place(place_id: int, session: Database):
    session.delete(get_place(place_id, session))
    save_order(session, list_places(session))
