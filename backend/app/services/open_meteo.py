import asyncio
from time import monotonic

import httpx
from fastapi import HTTPException
from pydantic import BaseModel, ValidationError


CACHE_LIMIT = 128
_cache = {}


async def fetch(url: str, params: dict, model: type[BaseModel]):
    key = (url, str(httpx.QueryParams(sorted(params.items()))), model)
    cached = _cache.get(key)
    if cached and monotonic() < cached[0]:
        return cached[1].model_copy(deep=True)

    try:
        # HTTPX timeouts apply per operation. Limit the whole request too.
        async with asyncio.timeout(10):
            async with httpx.AsyncClient(timeout=10) as client:
                for attempt in range(2):
                    try:
                        response = await client.get(url, params=params)
                        response.raise_for_status()
                        break
                    except httpx.HTTPStatusError as exc:
                        if attempt or exc.response.status_code < 500:
                            raise
                    except httpx.TransportError:
                        if attempt:
                            raise
                    await asyncio.sleep(0.25)

                result = model.model_validate_json(response.content)
                if CACHE_LIMIT:
                    if len(_cache) >= CACHE_LIMIT:
                        _cache.pop(next(iter(_cache)))
                    ttl = 86400 if url.endswith("/archive") else 600
                    _cache[key] = (monotonic() + ttl, result.model_copy(deep=True))
                return result
    except (TimeoutError, httpx.TimeoutException) as exc:
        raise HTTPException(502, "Weather service timed out.") from exc
    except (httpx.HTTPError, ValidationError) as exc:
        raise HTTPException(502, "Weather service is temporarily unavailable.") from exc
