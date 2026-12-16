from fastapi import HTTPException
from pydantic import BaseModel, Field

from app.services.open_meteo import fetch


class Location(BaseModel):
    name: str
    region: str | None = Field(None, validation_alias="admin1")
    country: str | None = None
    country_code: str | None = None
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class SearchResponse(BaseModel):
    results: list[Location] = []


async def search_locations(query: str):
    try:
        lat, lon = map(float, query.split(","))
    except ValueError:
        # Place names can also contain commas.
        pass
    else:
        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
            raise HTTPException(422, "Latitude must be between -90 and 90 and longitude between -180 and 180.")
        return [Location(name=f"{lat}, {lon}", latitude=lat, longitude=lon)]

    data = await fetch(
        "https://geocoding-api.open-meteo.com/v1/search",
        {"name": query, "count": 5},
        SearchResponse,
    )
    if not data.results:
        raise HTTPException(404, "No location found. Try another search.")
    return data.results[:5]
