URL = "/api/places"
PLACE = {"name": "London", "latitude": 51.5, "longitude": 0}


def test_places(client):
    assert client.get(URL).json() == []
    first = client.post(URL, json=PLACE)
    assert first.status_code == 201
    assert client.get(URL + "/1").json() == first.json()
    assert client.post(URL, json=PLACE).status_code == 409
    second = client.post(URL, json={**PLACE, "name": "Paris", "latitude": 49}).json()
    second.update(name="Paris, France", position=0)
    assert client.put(URL + "/2", json=second).json() == second
    assert [p["id"] for p in client.get(URL).json()] == [2, 1]
    assert client.delete(URL + "/2").status_code == 204
    assert client.get(URL).json() == [first.json()]
    assert client.get(URL + "/2").status_code == 404


def test_place_validation(client):
    for invalid in [{"name": " "}, {"latitude": -91}, {"longitude": 181}]:
        assert client.post(URL, json={**PLACE, **invalid}).status_code == 422
    client.post(URL, json=PLACE)
    assert client.put(URL + "/1", json={**PLACE, "position": 1}).status_code == 422
