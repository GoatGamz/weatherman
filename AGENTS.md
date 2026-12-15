# AGENTS.md

Instructions for AI coding agents (OpenAI Codex and others) working in this repository.

## Project

A full-stack weather app for the PM Accelerator AI Engineer Intern assessment.
Requirements and their IDs (R1, B1, S1...) are in `docs/requirements.md`. Reference the ID in every task.

## The developer is learning

Rohan is a beginner learning professional development. For every change:

- Keep changes small: one feature or fix per task.
- Explain what you changed and why in plain language, including any new concept.
- Prefer simple, readable code over clever code. Add short comments where the "why" is not obvious.
- Do not add a new dependency without asking first and explaining why it is needed.

## Stack

- `frontend/`: React 19 + Vite, plain JavaScript (no TypeScript). Components in `src/components/`, API calls in `src/services/`.
- `backend/`: Python + FastAPI, SQLite through SQLModel. Endpoints in `app/routes/`, business logic in `app/services/`, settings in `app/config.py`.
- Weather data: Open-Meteo (no API key). Never hard-code weather data.

## Commands

- Backend: `cd backend && source .venv/bin/activate && uvicorn app.main:app --reload`
- Backend tests: `cd backend && source .venv/bin/activate && pytest`
- Frontend: `cd frontend && npm run dev`
- Frontend build check: `cd frontend && npm run build`

Run the backend tests and the frontend build before saying a task is done. Never claim tests passed if you did not run them.

## Conventions

- React component files: PascalCase, e.g. `WeatherCard.jsx`. Other JS files: camelCase, e.g. `weatherApi.js`.
- Python files and functions: snake_case, e.g. `geocoding.py`, `get_forecast()`.
- All API routes start with `/api/`.
- Commit messages: Conventional Commits, e.g. `feat: add 5-day forecast`, `fix: handle city not found`.

## Never

- Commit `.env` files, API keys or database files.
- Delete or rewrite files unrelated to the task.
- Deploy, publish or change repository settings.
