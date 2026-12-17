import httpx
import pytest


@pytest.mark.parametrize("units", ["fahrenheit", "celsius"])
def test_forecasts(client, upstream, units):
    query = f"?lat=40.5&lon=-74.4&units={units}"
    hourly = {
        "time": [f"2026-12-16T{hour:02}:00" for hour in range(24)],
        "temperature_2m": list(range(24)), "is_day": [0] * 12 + [1] * 12,
        "weather_code": [2] * 24, "precipitation_probability": [0] * 23 + [75],
    }
    for field in ("apparent_temperature", "relative_humidity_2m", "wind_speed_10m",
                  "wind_direction_10m", "wind_gusts_10m", "uv_index", "visibility",
                  "pressure_msl", "precipitation"):
        hourly[field] = [10] * 24
    daily = {
        "time": [f"2026-12-{day}" for day in range(16, 26)],
        "rain_sum": [25] * 10, "precipitation_sum": [25] * 10, "snowfall_sum": [0] * 10,
        "wind_gusts_10m_max": [60] * 10, "wind_speed_10m_max": [20] * 10, "uv_index_max": [4] * 10,
        "temperature_2m_max": [12] * 10, "temperature_2m_min": [-2] * 10,
        "weather_code": [61] * 10, "precipitation_probability_max": [50] * 10,
        "sunrise": ["2026-12-16T07:15"] * 10, "sunset": ["2026-12-16T16:35"] * 10,
    }
    data = {"hourly": hourly, "daily": daily,
            "current": {"uv_index": 2.1, "visibility": 12000, "pressure_msl": 1008}}
    upstream.return_value = httpx.Response(200, json=data, request=upstream.return_value.request)
    hours = client.get("/api/weather/hourly" + query).json()
    assert len(hours) == 24
    assert hours[0]["is_day"] is False
    assert hours[-1]["temperature"] == 23 and hours[-1]["rain_chance"] == 75
    params = upstream.call_args.kwargs["params"]
    assert params["forecast_hours"] == 24 and params["temperature_unit"] == units
    assert params["wind_speed_unit"] == ("mph" if units == "fahrenheit" else "kmh")
    data["hourly"] = {key: values * 2 for key, values in hourly.items()}
    data["hourly"]["time"] = ([f"2026-12-20T{hour:02}:00" for hour in range(24)] +
                               [f"2026-12-21T{hour:02}:00" for hour in range(24)])
    upstream.return_value = httpx.Response(200, json=data, request=upstream.return_value.request)
    detail = client.get("/api/weather/hourly" + query + "&include_past=true").json()
    assert upstream.call_args.kwargs["params"]["past_hours"] == 24
    assert len(detail) == 48 and detail[24]["wind_gusts_10m"] == 10
    date_hours = client.get("/api/weather/hourly" + query + "&date=2026-12-20").json()
    assert len(date_hours) == 24
    assert upstream.call_args.kwargs["params"]["start_date"] == "2026-12-20"
    result = client.get("/api/weather/daily" + query).json()
    assert len(result["days"]) == 10
    assert result["days"][0] == {"date": "2026-12-16", "high": 12, "low": -2,
        "weather_code": 61, "rain_chance": 50, "wind_speed_10m_max": 20,
        "wind_gusts_10m_max": 60, "uv_index_max": 4, "sunrise": "2026-12-16T07:15:00",
        "sunset": "2026-12-16T16:35:00", "precipitation_sum": 25}
    assert result["sunrise"].endswith("07:15:00") and result["sunset"].endswith("16:35:00")
    assert result["visibility_m"] == 12000 and result["pressure_hpa"] == 1008
    assert result["uv_index"] == 2.1
    params = upstream.call_args.kwargs["params"]
    assert params["forecast_days"] == 10 and params["temperature_unit"] == units
    assert params["timezone"] == "auto"


@pytest.mark.parametrize("path", ["hourly", "daily"])
def test_invalid_forecast(client, upstream, path):
    url = "/api/weather/" + path
    assert client.get(url + "?lat=100&lon=0").status_code == 422
    upstream.assert_not_called()
    upstream.return_value = httpx.Response(200, json={}, request=upstream.return_value.request)
    assert client.get(url + "?lat=0&lon=0").status_code == 502


def test_air_quality(client, upstream):
    data = {"hourly": {"time": ["2026-12-16T12:00"], "us_aqi": [42],
                       "grass_pollen": [1], "birch_pollen": [None]},
            "current": {"us_aqi": 42, "grass_pollen": 0, "olive_pollen": 2.5, "birch_pollen": None}}
    upstream.return_value = httpx.Response(200, json=data, request=upstream.return_value.request)
    assert client.get("/api/weather/air?lat=45&lon=2").json() == {
        "hours": [{"time": "2026-12-16T12:00:00", "us_aqi": 42, "pollen": 1}],
        "us_aqi": 42, "pollen": {"grass": 0, "olive": 2.5},
    }


def test_next_hour(client, upstream):
    data = {"minutely_15": {"precipitation": [8, 0, 1, 2, 0]}}
    upstream.return_value = httpx.Response(200, json=data, request=upstream.return_value.request)
    assert client.get("/api/weather/rain?lat=40&lon=-74").json() == [0, 1, 2, 0]
