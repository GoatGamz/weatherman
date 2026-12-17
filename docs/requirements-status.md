# Assessment status and demo guide

This follows [the requirements](requirements.md) and [the design checklist](design/assessment-map.md). Paths below are relative to `frontend/src/` and `backend/app/`. Items are implemented unless marked otherwise.

| ID and requirement | Code or evidence | How to demonstrate |
| --- | --- | --- |
| R1 Location input · partial | components/SearchBar.jsx, services/geocoding.py | Search London, a town, 08854 and 40.5,-74.4. Landmark coverage depends on the geocoder. There is no dedicated landmark search or result-type label. |
| R2 Current conditions | components/CurrentWeather.jsx, services/weather.py | Pick a match and read temperature, condition, high, low and Weatherman’s tip. |
| R3 Browser location | services/geolocation.js, App.jsx | Press the arrow and allow access. Reload after granting permission. If name lookup fails, look for My location. |
| R4 Condition icons | utils/weatherIcons.js, utils/weatherScene.js, components/Weatherman.jsx | Compare partly cloudy and overcast forecast days. Compare a cold location with a warm one. |
| R5 Live API data | services/open_meteo.py, services/forecast.py | Inspect the current weather response in Network and compare it to Home. |
| R6 React | App.jsx, components/ | Navigate between Home and trips without reloading. |
| R7 Responsive layout | App.css, components/*.css | Resize from 1280 to 768 and 360 px. Check menu, map and hourly strip. Optional map layers are absent. |
| R8 Create | components/TripForm.jsx, routes/trips.py, models.py | Choose New trip, select a place, dates and time outside, then save. |
| R9 Validation | schemas.py, services/trips.py, services/geocoding.py | In /docs try reversed dates, 31 inclusive days, a nonexistent name and latitude 91. Dates must fall within 1940–2100. Names use the top geocoder match. |
| R10 Read | components/Trips.jsx, services/trips.py | Reload My trips and open a card to inspect daily readings. |
| R11 Update | components/TripForm.jsx, services/trips.py | Edit dates and check the regenerated rows. Try an invalid range. |
| R12 Delete | components/Trips.jsx, routes/trips.py | Cancel deletion first, then confirm deletion of a demo trip and refresh. |
| R13 JSON and CSV | components/Trips.jsx, utils/tripExport.js | Open trip detail and download both files. Check dates and Celsius readings. |
| R14 REST | routes/trips.py, services/tripsApi.js | Inspect GET, POST, PUT and DELETE under /api/trips in /docs. |
| R15 Attribution | components/AboutFooter.jsx | Find Rohan Deshide and expand About PM Accelerator. |
| B1 Five-day forecast | components/Forecast.jsx | Read the first five days of the ten-day card. |
| B2 Friendly errors | services/weatherApi.js, services/geolocation.js, services/open_meteo.py | Search nonsense, block location, then stop the API and retry a search. |
| B3 Map API | components/MapTool.jsx | Open the map tool, select a marker and press Open. This is a standalone map. |
| E1 Trip planner | services/trip_weather.py, components/Calendar.jsx | Compare a past date, today through day +15 and later dates. Recorded includes recent fallback data. Typical uses prior years when forecasts are unavailable. |
| E2 Clothing and packing | utils/whatToWear.js, utils/packing.js, components/Packing.jsx | Check the speech bubble and tick a packing item. Reopen the trip. |
| E3 Extra conditions | components/Forecast.jsx, components/AirQuality.jsx | Find UV, US AQI, sun times and feels-like temperature on Home. |
| E4 Units | App.jsx, components/Trips.jsx | Toggle units and check daily temperatures and inches versus millimeters. |
| E5 YouTube · dropped | Design checklist | No video integration. Demonstrate B3 instead. |
| E6 Recent searches · absent | components/Sidebar.jsx | Recent shows unpinned trips only. Saved places are explicit bookmarks. |
| S1 Repository access | Public GitHub repository | Open [Weatherman](https://github.com/GoatGamz/weatherman) signed out. |
| S2 Setup guide | README.md | Follow the two-terminal setup. |
| S3 Dependencies | backend/requirements.txt, frontend/package.json, frontend/package-lock.json | Run pip install and npm ci as documented. |
| S4 Demo video · unverified | External submission | Verify a viewable 1–2 minute recording of code and output. |
| S5 Form · unverified | External submission | Check the Google form receipt for both assessments. |

The optional design ideas include a trips table, historical comparisons, calendar export and official alerts. The app uses trip cards with export on detail, a last-year comparison and forecast-based advisories. It has no fixed 1960 comparison, calendar file export or official alert feed.
