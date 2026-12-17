import asyncio

import httpx
import pytest
from fastapi import HTTPException
from pydantic import BaseModel

from app.services import open_meteo


class Reading(BaseModel):
    value: int


def read(path="forecast", lat=1):
    return asyncio.run(open_meteo.fetch("https://example.org/" + path, {"lat": lat}, Reading))


@pytest.mark.parametrize("path,ttl", [("forecast", 600), ("archive", 86400)])
def test_cache_expiry_and_location(upstream, monkeypatch, path, ttl):
    monkeypatch.setattr(open_meteo, "CACHE_LIMIT", 2)
    now = 0
    monkeypatch.setattr(open_meteo, "monotonic", lambda: now)
    upstream.return_value = httpx.Response(200, json={"value": 4}, request=upstream.return_value.request)
    read(path).value = 5
    now = ttl - 1
    assert read(path).value == 4
    assert upstream.call_count == 1
    read(path, 2)
    now = ttl
    read(path)
    assert upstream.call_count == 3


def test_retry_once(upstream):
    request = upstream.return_value.request
    upstream.side_effect = [httpx.Response(503, request=request),
                            httpx.Response(200, request=request, json={"value": 7})]
    assert read().value == 7
    upstream.side_effect = httpx.ConnectError("offline")
    with pytest.raises(HTTPException) as error:
        read()
    assert error.value.status_code == 502
    assert upstream.call_count == 4
