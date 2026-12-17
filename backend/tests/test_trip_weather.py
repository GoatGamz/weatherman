from datetime import date, timedelta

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


@pytest.mark.parametrize("missing", ["short", "null", "gap"])
def test_december_trip_uses_typical_for_missing_forecast(client, trip_data, weather_api, missing):
    respond = weather_api.side_effect

    def december(url, *, params):
        response = respond(url, params=params)
        if url != FORECAST:
            return response
        daily = response.json()["daily"]
        start = date(2026, 12, 16) - timedelta(days=params["past_days"])
        daily["time"] = [(start + timedelta(days=i)).isoformat() for i in range(len(daily["time"]))]
        if missing in ("short", "gap"):
            for column in daily.values():
                column.pop(-1 if missing == "short" else -2)
        else:
            daily["weather_code"][-1] = None
        return httpx.Response(200, json={"daily": daily}, request=response.request)

    weather_api.side_effect = december
    trip_data.update(start_date="2026-12-27", end_date="2027-01-09")
    response = client.post(URL, json=trip_data)
    assert response.status_code == 201
    days = response.json()["days"]
    assert [day["date"] for day in days] == [
        (date(2026, 12, 27) + timedelta(days=i)).isoformat() for i in range(14)
    ]
    expected = ["forecast"] * 4 + ["typical"] * 10
    if missing == "gap":
        expected[3:5] = ["typical", "forecast"]
    assert [day["source"] for day in days] == expected


def test_weather_history(client, weather_api):
    url = "/api/weather/history?lat=40&lon=-74&units=fahrenheit"
    for start, end in [("1939-12-31", "1940-01-01"), ("2020-02-01", "2020-01-01"),
                       ("2020-01-01", "2020-02-01")]:
        assert client.get(f"{url}&start={start}&end={end}").status_code == 422
    weather_api.assert_not_called()
    days = client.get(url + "&start=2024-02-01&end=2024-02-29").json()
    assert len(days) == 29
    assert days["2024-02-29"]["low"] == 29
    assert weather_api.call_args.args[0] == ARCHIVE
    assert weather_api.call_args.kwargs["params"]["temperature_unit"] == "fahrenheit"


@pytest.mark.parametrize("unit,high", [("fahrenheit", 67.5), ("celsius", 19.7)])
def test_piscataway_archive_units(client, upstream, unit, high):
    day = "2026-12-07"
    data = {"daily": {"time": [day], "temperature_2m_max": [high], "temperature_2m_min": [5],
                      "precipitation_sum": [0], "weather_code": [1]}}
    upstream.return_value = httpx.Response(200, json=data, request=upstream.return_value.request)
    result = client.get(f"/api/weather/history?lat=40.49927&lon=-74.39904&units={unit}&start={day}&end={day}")
    params = upstream.call_args.kwargs["params"]
    assert (params["latitude"], params["longitude"]) == (40.49927, -74.39904)
    assert params["temperature_unit"] == unit
    assert result.json()[day]["high"] == high
