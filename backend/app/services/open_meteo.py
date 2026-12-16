import asyncio

import httpx
from fastapi import HTTPException
from pydantic import BaseModel, ValidationError


async def fetch(url: str, params: dict, model: type[BaseModel]):
    try:
        # HTTPX timeouts apply per operation. Limit the whole request too.
        async with asyncio.timeout(10):
            async with httpx.AsyncClient(timeout=10) as client:
                response = await client.get(url, params=params)
                response.raise_for_status()
                return model.model_validate_json(response.content)
    except (TimeoutError, httpx.TimeoutException) as exc:
        raise HTTPException(502, "Weather service timed out.") from exc
    except (httpx.HTTPError, ValidationError) as exc:
        raise HTTPException(502, "Weather service is temporarily unavailable.") from exc
