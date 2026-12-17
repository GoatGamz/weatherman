# Weatherman

Weatherman helps travelers decide what to wear today and what to pack for a trip. Rohan Deshide built it for the PM Accelerator AI Engineer Intern frontend and backend assessments.

## Features

- Search by place, postal code or coordinates, or allow browser location access.
- See current conditions, a next-hour precipitation chart, 24 hourly readings and a 10-day outlook. Switch between °F and °C. Weatherman changes outfits and offers clothing advice.
- Check UV, air quality, pollen where available, and past weather on the calendar. Forecast advisories use app thresholds and are not official warnings.
- Customize Home, save and compare places, and explore places and trips on the map.
- Create, pin, edit and delete trips of up to 30 days. Review daily conditions, check off packing items and download trip JSON or CSV. Exports use Celsius and millimeters.

Trips and saved places share the backend’s SQLite database. Home preferences and packing checks stay in the browser. A trip link needs access to the same database. Place links include coordinates, so check them before sharing.

## Screenshots

_Placeholders for Home, the map and trip detail on desktop and phone._

## Run locally

Use Python 3.14 and a recent Node.js LTS release with npm. Run both terminals from the repository root. No API keys are required.

### Backend

```sh
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
uvicorn app.main:app --reload
```

FastAPI creates `backend/weather.db` on startup. Open [interactive API docs](http://localhost:8000/docs) to try requests.

### Frontend

```sh
cd frontend
npm ci
npm run dev
```

Open [Weatherman](http://localhost:5173) or the address printed by Vite. Vite forwards `/api` requests to port 8000. Try London or `40.5,-74.4`. Internet access is needed for live data.

## Tests and production build

From the repository root after setup, run

```sh
(cd backend && .venv/bin/python -m pytest)
(cd frontend && node --test tests/*.test.js && npm run build)
```

Backend tests use fake weather responses and temporary databases. The production frontend is written to `frontend/dist`.

## Data and APIs

React calls FastAPI for [Open-Meteo](https://open-meteo.com/) geocoding, forecast, historical weather and air quality data. Successful responses are cached in memory for ten minutes, or one day for archive data. Trip days beyond the forecast window use historical averages, which are estimates.

The browser uses [BigDataCloud](https://www.bigdatacloud.com/) to look up a locality from rounded coordinates. Leaflet displays map tiles from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

## About PM Accelerator

[Product Manager Accelerator](https://www.pmaccelerator.io/) supports product managers at different career stages through training, mentoring and hands-on product work. Expand **About PM Accelerator** in the app footer for more information.

See the [assessment status and demo guide](docs/requirements-status.md).
