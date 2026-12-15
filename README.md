# Weather App

A full-stack weather app for travelers: search any place, see current weather and a 5-day forecast, and save trips (a place plus dates) with their temperatures. Built for the PM Accelerator AI Engineer Intern technical assessment, covering both Tech Assessment 1 (frontend) and Tech Assessment 2 (backend).

> **Status:** project setup complete. Features are being built (see [docs/requirements.md](docs/requirements.md)).

**Author:** Rohan Deshide

## Features

Planned, tracked in [docs/requirements.md](docs/requirements.md):

- [ ] Search by city, zip or postal code, GPS coordinates or landmark
- [ ] Current weather with icons, plus "use my location"
- [ ] 5-day forecast
- [ ] Save, view, edit and delete trips (CRUD) with validated dates and locations
- [ ] Export saved trips to JSON and CSV
- [ ] Map of the location, packing hints, air quality, UV, °C/°F toggle
- [ ] Responsive layout for desktop, tablet and phone

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 19 + Vite (JavaScript) |
| Backend | Python + FastAPI |
| Database | SQLite (via SQLModel) |
| Weather data | [Open-Meteo](https://open-meteo.com/) (free, no API key) |
| Map | Leaflet + OpenStreetMap |

## Project structure

```
weather-app/
├── README.md        project overview (this file)
├── AGENTS.md        instructions for AI coding agents (Codex)
├── .gitignore       files Git must not track
├── docs/            requirements, setup guide, design files
├── frontend/        React app (Assessment 1)
└── backend/         FastAPI app and database (Assessment 2)
```

## Getting started

You need Git, Node.js (LTS) and Python 3.11 or newer. Full beginner instructions are in [docs/setup-guide.md](docs/setup-guide.md).

**1. Backend** (terminal window 1)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

The API runs at http://localhost:8000. Interactive API docs are at http://localhost:8000/docs.

**2. Frontend** (terminal window 2)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173.

**3. Tests**

```bash
cd backend
source .venv/bin/activate
pytest
```

## About PM Accelerator

Product Manager Accelerator (PM Accelerator) is a career program, founded in 2020 and based in Boston, that supports product managers at every stage of their careers, from students seeking entry-level roles to directors moving into leadership. Its services include PMA Pro (an end-to-end PM job-hunting program with mock interviews and referrals), the AI PM Bootcamp (building a real AI product with engineers, data scientists and designers), PMA Power Skills, PMA Leader and 1:1 resume reviews, plus 500+ free trainings. Learn more at https://www.pmaccelerator.io/.

## Credits

Weather data by [Open-Meteo.com](https://open-meteo.com/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
