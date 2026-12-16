# Assessment checklist: where each requirement lives in the mockup

Use this to check nothing is missed. IDs match `docs/requirements.md` and the GitHub Issues.
✅ = shown in the mockup · 🟡 = partly shown, finish it in the build · ⬜ = not in the mockup yet

## Required

| ID | Requirement | Where in the mockup | Mockup |
| --- | --- | --- | --- |
| R1 | Enter a location: city, zip, coordinates or landmark | One search box in the top bar, saved places panel, trip form and map tool. The results show the kind (City, Zip, Coordinates, Landmark) | ✅ |
| R2 | Show current weather clearly | Home hero: place, temperature, condition, high/low, plus the tiles | ✅ |
| R3 | Weather for the user's current location | Location arrow button next to search (filled when you're viewing your location). Home opens on "📍 My location" | ✅ |
| R4 | Icons or images for conditions | Weather icons everywhere, the animated sky and Weatherman's outfits | ✅ |
| R5 | Real API data, nothing hard-coded | Mockup uses sample data. The build gets everything from Open-Meteo | ⬜ build |
| R6 | JavaScript framework | React (already set up) | ⬜ build |
| R7 | Responsive (desktop, tablet, phone) | Phone layout works for home and the map. **To add:** the map tool's layers on phone (a bottom sheet) | 🟡 |
| R8 | CREATE: save location + date range + temperatures | Trip planner, "Save trip" | ✅ |
| R9 | Validate dates and that the location exists | Trip form shows the date error. Search shows "No place found". **To add:** "Did you mean…?" for typos | 🟡 |
| R10 | READ: view all saved records | Pinned and recent trips in the sidebar, saved places panel. **Idea:** a "My trips" list page so graders see every record at once | 🟡 |
| R11 | UPDATE with validation | Open a trip, edit the place or dates, save. The same checks run again | ✅ |
| R12 | DELETE | Trip planner "Delete", saved places ••• menu | ✅ |
| R13 | Export data | "Export report" at the bottom of Home (pick place, sections, 5/7/10-day, charts) and trip "Export". Formats: PDF, Markdown, JSON, CSV | ✅ |
| R14 | REST API between frontend and backend | Not visible on screen. FastAPI shows it at `/docs` | ⬜ build |
| R15 | Your name + About PM Accelerator | Footer: "Built by Rohan Deshide", the About PM Accelerator button, plus Data sources, Privacy, Help and About Weatherman | ✅ |

## Bonus

| ID | Bonus | Where in the mockup | Mockup |
| --- | --- | --- | --- |
| B1 | 5-day forecast | 10-day forecast tile, which covers it | ✅ |
| B2 | Graceful errors | "No place found" in search, the date error, and Weatherman's alert mode for "service down". **To add:** "Location blocked, search instead" | 🟡 |
| B3 | Extra API (maps, YouTube…) | Home mini map, the full map tool and the trip area map | ✅ |

## Our extras

| ID | Feature | Where | Mockup |
| --- | --- | --- | --- |
| E1 | Trip planner with forecast or history | Trip planner + Calendar & history (1940 to 2100) | ✅ |
| E2 | What to wear / packing | "What to wear" tile, the trip packing list and Weatherman's tip | ✅ |
| E3 | UV, air quality, sun, feels like | Home tiles | ✅ |
| E4 | °F / °C toggle | Top bar | ✅ |
| E5 | YouTube videos | **Dropped:** replaced by the trip area map (your call) | — |
| E6 | Recent searches | Sidebar "Recent" | ✅ |

## Submission (not in the app)

S1 repo is public ✅ · S2 README · S3 requirements.txt and package.json ✅ · S4 1–2 min demo video · S5 Google form.

## Ideas to stand out (pick any, none are required)

1. **My trips page:** one table of every saved trip with Edit, Delete and Export. This makes the CRUD easy to see in the demo video.
2. **Then vs now:** in the calendar, compare a date with the same date in 1960 ("It was 6° cooler then"). The historical data is free.
3. **Add trip to calendar:** export a trip as an `.ics` file that opens in Google or Apple Calendar.
4. **US weather alerts:** the free National Weather Service API, shown in the map tool's "Alerts nearby" section.
