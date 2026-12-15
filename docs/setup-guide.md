# Setup guide (Phase 2)

This guide gets a brand-new Mac ready to run this project, then explains every file and why it exists.
Commands go in the **Terminal** app (press Cmd + Space, type "Terminal"). Run each line as its own command: paste one line, press Enter, wait for the `%` prompt, then the next.

---

## Part 1: Install your tools (one time per computer)

| Tool | What it is | Why we need it |
| --- | --- | --- |
| Homebrew | A package manager for macOS: installs developer tools with one command | Easiest way to install Git and Python, and keep them updated |
| Git | Version control: saves snapshots ("commits") of your code | Track every change, undo mistakes, push to GitHub |
| Node.js (LTS) | Runs JavaScript outside the browser; includes `npm` | Runs the React dev server and installs frontend packages |
| Python 3.14 | The backend language | Runs FastAPI, the database code and tests |
| VS Code | Code editor | Where you read and write code; has a Codex extension |
| Codex | OpenAI's coding agent (CLI, IDE extension, desktop app) | Your AI pair programmer (set up properly in Phase 4) |

### 1.1 Homebrew

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

At the end it prints "Next steps" with two commands to add Homebrew to your PATH. **Run those two commands.** Then check:

```bash
brew --version
```

### 1.2 Git and Python

```bash
brew install git python@3.14
git --version
python3 --version
```

### 1.3 Node.js

Download the **LTS** installer from https://nodejs.org and run it. LTS ("long-term support") is the stable version companies use. Then check:

```bash
node --version
npm --version
```

### 1.4 VS Code

Download from https://code.visualstudio.com and drag it into Applications. Open it, press Cmd + Shift + P, type **"Shell Command: Install 'code' command in PATH"** and press Enter. Two similar commands appear: choose **Install**, not **Uninstall**. If you see "successfully uninstalled", just run it again and pick Install. Then quit and reopen Terminal, and `code .` opens the current folder in VS Code.

Then open the Extensions panel (Cmd + Shift + X) and install: **Python** (Microsoft), **Prettier**, **ESLint** and **Codex** (OpenAI).

### 1.5 Tell Git who you are

```bash
git config --global user.name "Rohan Deshide"
git config --global user.email "the-email-on-your-github-account"
git config --global init.defaultBranch main
```

Every commit is stamped with this name and email, and GitHub uses the email to link commits to your profile.

### 1.6 Codex (install now, configure in Phase 4)

If you installed Node with the nodejs.org installer, global installs (`-g`) need a folder you own first, or npm fails with `EACCES: permission denied`. Do this once (don't use `sudo` instead):

```bash
mkdir -p ~/.npm-global
npm config set prefix ~/.npm-global
echo 'export PATH="$HOME/.npm-global/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

Then install Codex:

```bash
npm install -g @openai/codex
codex --version
```

Run `codex` once and choose **Sign in with ChatGPT** (your Plus plan includes Codex). Type `/model` to see the models; pick the newest (GPT-6.3 Astra as of December 2026). Type `/quit` to exit. Don't ask it to build anything yet.

---

## Part 2: Run the project for the first time

Open the project folder in Terminal. The quotes matter because the folder names contain spaces:

```bash
cd "$HOME/Documents/Documents - Rohansai’s MacBook Pro/Work/Projects/Weather App/weather-app"
code .
```

### 2.1 Backend (Terminal window 1)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

`venv` creates a private Python environment for this project, `activate` turns it on (your prompt starts with `(.venv)`), `pip install` downloads the packages, `cp` makes your own settings file, and `uvicorn` starts the API server.

Open http://localhost:8000/api/health: you should see `{"status":"ok"}`.
Open http://localhost:8000/docs: FastAPI's automatic, clickable API documentation.

### 2.2 Frontend (Terminal window 2, Cmd + T)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173. You should see **Frontend: running** and **Backend: ok**. That means all three pieces work: React in the browser, Vite's proxy, and FastAPI. That is the Phase 2 milestone.

### 2.3 Run the tests

```bash
cd backend
source .venv/bin/activate
pytest
```

Stop a server with Ctrl + C. Next time you only need `source .venv/bin/activate` + `uvicorn ...` and `npm run dev`, not the installs.

---

## Part 3: What every file does

```
weather-app/                    <- the repository root (becomes the GitHub repo)
├── README.md                   front door: what the app is and how to run it
├── AGENTS.md                   rules Codex reads before working on the code
├── .gitignore                  what Git must never save (secrets, downloads, junk)
├── docs/
│   ├── requirements.md         checklist of every assessment requirement, with IDs
│   ├── setup-guide.md          this file
│   └── design/                 your sketches, wireframes and mockups go here
├── frontend/                   Assessment 1: what users see
│   ├── package.json            the frontend's "shopping list" of packages + scripts
│   ├── package-lock.json       (created by npm install) exact versions installed
│   ├── vite.config.js          dev server settings; forwards /api to the backend
│   ├── index.html              the single HTML page; React fills <div id="root">
│   ├── .env.example            template of frontend settings
│   ├── public/                 static files served as-is (favicon, images)
│   └── src/
│       ├── main.jsx            entry point: starts React
│       ├── App.jsx             the top-level component (the whole page)
│       ├── App.css             styles
│       ├── components/         reusable UI pieces, e.g. SearchBar.jsx, WeatherCard.jsx
│       └── services/           functions that call the backend, e.g. weatherApi.js
└── backend/                    Assessment 2: server, API and database
    ├── requirements.txt        the backend's list of Python packages, pinned versions
    ├── .env.example            template of backend settings
    ├── app/
    │   ├── __init__.py         marks app/ as a Python package (can be empty)
    │   ├── main.py             creates the FastAPI app and registers routes
    │   ├── config.py           reads settings from environment variables
    │   ├── routes/             URL endpoints, e.g. routes/records.py -> /api/records
    │   └── services/           logic: calling Open-Meteo, geocoding, exporting
    └── tests/
        └── test_health.py      an automated test that checks /api/health
```

### How the pieces connect

1. You open http://localhost:5173. **Vite** serves `index.html`, which loads `src/main.jsx`.
2. `main.jsx` starts React and renders `App.jsx`.
3. `App.jsx` calls `fetch("/api/health")`. Vite's **proxy** (in `vite.config.js`) forwards anything starting with `/api` to http://localhost:8000.
4. **Uvicorn** receives it and hands it to the FastAPI app in `backend/app/main.py`, which returns JSON.
5. React shows the result. Later, the backend will also call Open-Meteo and read and write the SQLite database (`weather.db`), but the browser never talks to those directly.

Why split into routes and services? A **route** only deals with HTTP (what URL, what input, what response). A **service** does the real work (fetch weather, validate a date). Keeping them apart makes each file small, easy to test and easy for you to explain in your demo.

---

## Part 4: Naming conventions

| What | Convention | Example |
| --- | --- | --- |
| Repo and folder names | lowercase-with-hyphens | `weather-app`, `docs` |
| React component files | PascalCase `.jsx` | `WeatherCard.jsx` |
| Other JavaScript files | camelCase `.js` | `weatherApi.js` |
| JavaScript variables and functions | camelCase | `fetchForecast()` |
| Python files, variables, functions | snake_case | `geocoding.py`, `get_forecast()` |
| Python classes | PascalCase | `TripRecord` |
| Constants | UPPER_SNAKE_CASE | `DATABASE_URL` |
| Special files | conventional names, keep as-is | `README.md`, `AGENTS.md`, `.gitignore` |

Avoid spaces in code file and folder names: they break commands unless quoted (you have seen this with the parent folder).

---

## Part 5: Dependencies and package management

A **dependency** is someone else's code your project uses (React, FastAPI). A **package manager** downloads it and records exactly what you use, so anyone can recreate your setup.

| | Frontend | Backend |
| --- | --- | --- |
| Package manager | `npm` | `pip` |
| List of packages | `package.json` | `requirements.txt` |
| Exact lock | `package-lock.json` (commit it) | versions pinned with `==` |
| Where they are installed | `node_modules/` (not committed) | `.venv/` (not committed) |
| Add a package | `npm install leaflet` | `pip install name`, then add it to `requirements.txt` |

**Virtual environment (`.venv`)**: a private copy of Python just for this project, so its packages never clash with other projects. Always `source .venv/bin/activate` before running backend commands.

Reviewers run `npm install` and `pip install -r requirements.txt` to get everything; that is why the assessment asks for these files.

---

## Part 6: Environment variables and API keys

Settings that change between computers, or that are secret, live in **environment variables**, not in code.

- `.env.example` is committed: it lists every setting with safe example values, so others know what to set.
- `.env` is your real copy. `.gitignore` blocks it, so keys never reach GitHub.
- The backend reads them in `app/config.py` using `python-dotenv`.
- Frontend variables must start with `VITE_` and **end up in the browser**, where anyone can read them. So secret keys (like YouTube) belong only in `backend/.env`, and the backend calls that API for the frontend.

Open-Meteo needs no key. The only key this project may need is a free YouTube Data API key, in Phase 7.

If a key is ever committed by mistake: revoke it on the provider's site and create a new one. Deleting the commit is not enough because Git history keeps it.

---

## Checkpoint

- [ ] All tools installed and the version checks print numbers
- [ ] Backend health page shows `{"status":"ok"}`
- [ ] Frontend page shows **Backend: ok**
- [ ] `pytest` shows 1 passed

Next is Phase 3: turning this folder into a Git repository and putting it on GitHub.
