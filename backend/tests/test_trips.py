import httpx
import pytest
from sqlmodel import Session, select

from app import database
from app.models import TripDay

URL = "/api/trips"


def test_create_list_and_delete(client, trip_data, weather_api):
    assert client.get(URL).json() == []
    response = client.post(URL, json=trip_data)
    assert response.status_code == 201
    trip = response.json()
    assert trip["location_name"] == "0.0, 0.0"
    assert trip["time_outside"] == "mix"
    assert trip["created_at"].endswith("Z")
    assert len(trip["days"]) == 2
    assert "trip_id" not in trip["days"][0]
    path = f"{URL}/{trip['id']}"
    weather_api.reset_mock()
    assert client.get(path).json() == trip
    days = trip.pop("days")
    assert [d["date"] for d in days] == ["2026-01-09", "2026-01-10"]
    assert client.get(URL).json() == [{
        **trip, "avg_temp_max": 26, "avg_temp_min": 9.5, "total_days": 2,
        "rainy_days": 1, "sources": ["recorded", "forecast"],
    }]
    assert client.delete(path).status_code == 204
    assert client.get(URL).json() == []
    with Session(database.engine) as session:
        assert session.exec(select(TripDay)).all() == []
    assert client.get(path).status_code == 404
    assert client.put(path, json=trip_data).status_code == 404
    assert client.delete(path).status_code == 404
    weather_api.assert_not_called()


def test_name_lookup(client, weather_api):
    data = {"location_name": "Londn", "start_date": "2026-01-11", "end_date": "2026-01-11"}
    trip = client.post(URL, json=data).json()
    assert (trip["location_name"], trip["region"], trip["latitude"]) == ("London", "England", 51.5)
    assert client.post(URL, json={**data, "location_name": "missing"}).status_code == 422
    assert client.get("/api/locations/search?q=missing").status_code == 404


@pytest.mark.parametrize("changes", [
    {"start_date": "2026-01-11"}, {"end_date": "2026-02-08"},
    {"start_date": "1939-12-31", "end_date": "1940-01-01"},
    {"start_date": "2100-12-31", "end_date": "2101-01-01"},
    {"time_outside": "other"}, {"latitude": 91}, {"longitude": -181},
    {"latitude": None}, {"latitude": None, "longitude": None, "location_name": "  "},
])
def test_reject_invalid(client, trip_data, changes, weather_api):
    for method, path in [(client.post, URL), (client.put, URL + "/1")]:
        result = method(path, json={**trip_data, **changes})
        assert result.status_code == 422
        assert result.json()["detail"]
    weather_api.assert_not_called()


def test_update(client, trip_data, weather_api):
    original = client.post(URL, json=trip_data).json()
    path = URL + "/1"
    weather_api.reset_mock()
    trip_data.update(pinned=True, time_outside="outside")
    edited = client.put(path, json=trip_data).json()
    assert edited["pinned"] and edited["time_outside"] == "outside"
    assert edited["created_at"] == original["created_at"]
    assert edited["updated_at"] != original["updated_at"]
    assert edited["days"] == original["days"]
    weather_api.assert_not_called()

    trip_data.update(latitude=90, longitude=-180)
    assert client.put(path, json=trip_data).json()["latitude"] == 90
    assert weather_api.called
    trip_data.update(start_date="2026-01-10", end_date="2026-01-12")
    updated = client.put(path, json=trip_data).json()
    assert [d["date"] for d in updated["days"]] == ["2026-01-10", "2026-01-11", "2026-01-12"]
    weather_api.side_effect = httpx.ReadTimeout("timeout")
    trip_data.update(latitude=40)
    assert client.put(path, json=trip_data).status_code == 502
    assert client.post(URL, json=trip_data).status_code == 502
    assert client.get(path).json() == updated
    assert len(client.get(URL).json()) == 1


def test_sort(client, trip_data):
    for day, pinned in [("12", False), ("10", False), ("14", True)]:
        trip_data.update(start_date="2026-01-" + day, end_date="2026-01-" + day, pinned=pinned)
        assert client.post(URL, json=trip_data).status_code == 201
    assert [t["id"] for t in client.get(URL).json()] == [3, 2, 1]


def test_round_weather_in_responses_only(client, trip_data, weather_api):
    respond = weather_api.side_effect

    def precise_weather(url, *, params):
        response = respond(url, params=params)
        data = response.json()
        daily = data["daily"]
        size = len(daily["time"])
        daily["temperature_2m_max"] = [21.678] * size
        daily["temperature_2m_min"] = [-2.321] * size
        daily["precipitation_sum"] = [0.987] * size
        return httpx.Response(200, json=data, request=response.request)

    weather_api.side_effect = precise_weather
    trip = client.post(URL, json=trip_data).json()
    for day in trip["days"]:
        assert day["temp_max"] == 21.7
        assert day["temp_min"] == -2.3
        assert day["precipitation_mm"] == 1.0
    summary = client.get(URL).json()[0]
    assert summary["avg_temp_max"] == 21.7
    assert summary["avg_temp_min"] == -2.3
    assert summary["rainy_days"] == 0  # Stored rainfall is still below 1 mm.


def test_put_regenerates_weather_for_new_dates(client, trip_data, weather_api):
    original = client.post(URL, json=trip_data).json()
    path = f"{URL}/{original['id']}"
    weather_api.reset_mock()
    trip_data.update(start_date="2026-01-15", end_date="2026-01-16")
    response = client.put(path, json=trip_data)
    assert response.status_code == 200
    weather_api.assert_called_once()
    updated = response.json()
    assert updated["start_date"] == trip_data["start_date"]
    assert updated["end_date"] == trip_data["end_date"]
    assert [(d["date"], d["temp_min"]) for d in updated["days"]] == [
        ("2026-01-15", 15), ("2026-01-16", 16),
    ]
    assert client.get(path).json() == updated
