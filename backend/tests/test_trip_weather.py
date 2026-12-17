import httpx
import pytest

from app.services.trip_weather import ARCHIVE, FORECAST

URL = "/api/trips"


def test_mixed_sources(client, trip_data, weather_api):
    trip_data.update(end_date="2026-02-07")
    days = client.post(URL, json=trip_data).json()["days"]
    assert len(days) == 30
    assert [d["source"] for d in days] == ["recorded"] + ["forecast"] * 16 + ["typical"] * 13
    assert days[17] == {
        "date": "2026-01-26", "source": "typical", "weather_code": 1,
        "temp_max": 20.5, "temp_min": 26, "precipitation_mm": 0,
    }
    calls = [call.args[0] for call in weather_api.call_args_list]
    assert calls.count(FORECAST) == 1
    assert calls.count(ARCHIVE) == 11
    assert client.get(URL).json()[0]["sources"] == ["recorded", "forecast", "typical"]


@pytest.mark.parametrize("day,source", [
    ("1940-01-01", "recorded"), ("2026-01-10", "forecast"),
    ("2026-01-25", "forecast"), ("2026-01-26", "typical"), ("2100-12-31", "typical"),
])
def test_boundaries(client, trip_data, day, source):
    trip_data.update(start_date=day, end_date=day)
    result = client.post(URL, json=trip_data).json()
    assert result["days"][0]["source"] == source


def test_leap_day(client, trip_data, weather_api):
    trip_data.update(start_date="2028-02-28", end_date="2028-03-01")
    days = client.post(URL, json=trip_data).json()["days"]
    assert [d["temp_max"] for d in days] == [20.5, 20, 20.5]
    assert days[1]["weather_code"] == 0
    assert weather_api.call_count == 11


def test_new_year(client, trip_data, weather_api):
    trip_data.update(start_date="2030-12-31", end_date="2031-01-01")
    days = client.post(URL, json=trip_data).json()["days"]
    assert [d["temp_max"] for d in days] == [20.5, 20.5]
    assert weather_api.call_count == 12


def test_archive_gaps(client, trip_data, weather_api):
    respond = weather_api.side_effect

    def delayed(url, *, params):
        response = respond(url, params=params)
        if url == ARCHIVE:
            data = response.json()
            data["daily"]["temperature_2m_max"][-1] = None
            data["daily"]["temperature_2m_max"][0] = 30
            return httpx.Response(200, json=data, request=response.request)
        return response

    weather_api.side_effect = delayed
    trip_data.update(start_date="2026-01-08", end_date="2026-01-09")
    days = client.post(URL, json=trip_data).json()["days"]
    assert [d["source"] for d in days] == ["recorded", "recorded"]
    assert [d["temp_max"] for d in days] == [30, 26]
    for year in [2020, 2030]:
        trip_data.update(start_date=f"{year}-01-08", end_date=f"{year}-01-09")
        assert client.post(URL, json=trip_data).status_code == 502
    assert len(client.get(URL).json()) == 1


def test_missing_forecast_date_cannot_shift_today(client, trip_data, weather_api):
    respond = weather_api.side_effect

    def missing_date(url, *, params):
        response = respond(url, params=params)
        data = response.json()
        for column in data["daily"].values():
            column.pop(2)
        return httpx.Response(200, json=data, request=response.request)

    weather_api.side_effect = missing_date
    assert client.post(URL, json=trip_data).status_code == 502
    assert client.get(URL).json() == []
