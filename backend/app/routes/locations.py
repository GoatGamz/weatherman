from fastapi import APIRouter, HTTPException

from app.services.geocoding import Location, search_locations

router = APIRouter()


@router.get("/api/locations/search")
async def search(q: str) -> list[Location]:
    query = q.strip()
    if not query:
        raise HTTPException(422, "Search query cannot be empty.")
    return await search_locations(query)
