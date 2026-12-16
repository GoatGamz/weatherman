import httpx
import pytest

SEARCH = "/api/locations/search"


def test_search(client, upstream):
    place = {"name": "London", "admin1": "Ontario", "country": "Canada",
             "country_code": "CA", "latitude": 42.98, "longitude": -81.23}
    upstream.return_value = httpx.Response(
        200, json={"results": [place] * 6}, request=upstream.return_value.request
    )
    response = client.get(SEARCH, params={"q": " London, Canada "})
    assert response.status_code == 200
    assert upstream.call_args.kwargs["params"] == {"name": "London, Canada", "count": 5}
    assert response.json() == [{
        "name": "London", "region": "Ontario", "country": "Canada",
        "country_code": "CA", "latitude": 42.98, "longitude": -81.23,
    }] * 5


@pytest.mark.parametrize("q", ["40.5, -74.4", "-90,180", "90,-180"])
def test_coordinates(client, upstream, q):
    lat, lon = map(float, q.split(","))
    response = client.get(SEARCH, params={"q": q})
    assert response.json() == [{
        "name": f"{lat}, {lon}", "latitude": lat, "longitude": lon,
        "region": None, "country": None, "country_code": None,
    }]
    upstream.assert_not_called()


@pytest.mark.parametrize("q", ["91,0", "-91,0", "0,181", "0,-181", "   "])
def test_invalid_query(client, upstream, q):
    response = client.get(SEARCH, params={"q": q})
    assert response.status_code == 422
    if q.strip():
        assert "Latitude" in response.json()["detail"]
    upstream.assert_not_called()


@pytest.mark.parametrize("data", [{}, {"results": []}])
def test_no_matches(client, upstream, data):
    upstream.return_value = httpx.Response(200, json=data, request=upstream.return_value.request)
    response = client.get(SEARCH, params={"q": "nowhere"})
    assert response.status_code == 404
    assert "No location found" in response.json()["detail"]
