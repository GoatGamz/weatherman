from unittest.mock import patch

import httpx
import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def upstream():
    with patch("httpx.AsyncClient.get") as get:
        get.return_value = httpx.Response(200, request=httpx.Request("GET", "https://example.org"))
        yield get
