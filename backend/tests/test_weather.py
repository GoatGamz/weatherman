import httpx
import pytest

WEATHER = "/api/weather/current?lat=40.5&lon=-74.4"


@pytest.mark.parametrize("query,unit,wind,temp_label,wind_label,code,condition,day", [
    ("", "fahrenheit", "mph", "°F", "mph", 2, "Partly cloudy", 1),
    ("&units=celsius", "celsius", "kmh", "°C", "km/h", 999, "Unknown", 0),
])
def test_current_weather(client, upstream, query, unit, wind, temp_label, wind_label,
                         code, condition, day):
    data = {
        "timezone": "America/New_York",
        "current": {
            "temperature_2m": 20, "apparent_temperature": 19,
            "relative_humidity_2m": 65, "wind_speed_10m": 8.5,
            "weather_code": code, "is_day": day,
        },
        "daily": {"temperature_2m_max": [23], "temperature_2m_min": [14]},
    }
    upstream.return_value = httpx.Response(200, json=data, request=upstream.return_value.request)
    response = client.get(WEATHER + query)
    assert response.status_code == 200
    params = upstream.call_args.kwargs["params"]
    assert params["temperature_unit"] == unit
    assert params["wind_speed_unit"] == wind
    assert params["timezone"] == "auto"
    assert params["forecast_days"] == 1
    assert response.json() == {
        "temperature": 20, "feels_like": 19, "humidity": 65, "wind_speed": 8.5,
        "weather_code": code, "condition": condition, "is_day": bool(day),
        "high": 23, "low": 14, "timezone": "America/New_York",
        "units": {"temperature": temp_label, "wind_speed": wind_label, "humidity": "%"},
    }
    assert response.json()["is_day"] is bool(day)


@pytest.mark.parametrize("query", ["lat=91&lon=0", "lat=0&lon=-181", "lat=x&lon=0",
                                   "lat=0&lon=0&units=kelvin"])
def test_invalid_weather_query(client, upstream, query):
    assert client.get("/api/weather/current?" + query).status_code == 422
    upstream.assert_not_called()


@pytest.mark.parametrize("url", [WEATHER, "/api/locations/search?q=London"])
@pytest.mark.parametrize("error", ["timeout", "http", "malformed"])
def test_upstream_failures(client, upstream, url, error):
    if error == "timeout":
        upstream.side_effect = httpx.ReadTimeout("timeout")
    elif error == "http":
        upstream.return_value = httpx.Response(503, request=upstream.return_value.request)
    else:
        upstream.return_value = httpx.Response(200, json={"results": [None]},
                                              request=upstream.return_value.request)
    response = client.get(url)
    assert response.status_code == 502
    if error == "timeout":
        assert "timed out" in response.json()["detail"]
