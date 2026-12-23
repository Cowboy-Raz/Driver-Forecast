# ShiftCast — Driver's Shift Forecast

ShiftCast turns the hourly weather forecast into a **driving score** so rideshare and delivery drivers can choose
when to work. Search a city to see a Good / Fair / Poor score for each hour. A second view picks the **best
2–8 hour shift windows** in the next day or two.

> Built for Flatiron School SE04, Project 1: a front-end-only React application backed by an external API.

---

## The problem it solves

Rideshare and delivery drivers choose their own hours. Rain, snow, ice, fog and strong wind slow every trip
and make the drive riskier. A normal weather app shows temperatures and icons, and the driver still has to work
out which hours are good for driving.

**Who it's for:** gig drivers, couriers, and anyone else who drives for work on a flexible schedule.

**How they use it:** search a city, scan the colour-coded hours, then open **Best shift times** and choose a
shift length. Nothing to sign up for or log in to. Recently opened cities are remembered on the device.

---

## Features

- **City search** (controlled form) with input validation. The query is stored in the URL, so refresh and
  the back button keep working.
- **Current conditions**: temperature, feels-like, wind, gusts and the score for the current hour.
- **Hour by hour view**: next 12 / 24 / 48 hours grouped by day, with a filter that shows only Fair and
  Poor hours.
- **Best shift times view**: the top 3 non-overlapping windows for a 2, 4, 6 or 8 hour shift, plus a list
  of hours to avoid.
- **How scoring works** page that explains every rule.
- **Loading, error (with retry) and empty states** on every view that loads data.
- **Recent cities** saved in `localStorage`.
- Responsive layout down to phone width. Plain CSS only.

### Routes

| Path                            | View                     |
| ------------------------------- | ------------------------ |
| `/`                             | City search + recent     |
| `/forecast/:lat/:lon`           | Forecast → Hour by hour  |
| `/forecast/:lat/:lon/best-hours`| Forecast → Best shift    |
| `/about`                        | How scoring works        |
| `*`                             | Not found                |

---

## Setup

**Requirements:** Node.js **22.12 or newer** (`node -v`) and npm.

```bash
git clone <your-repo-url>
cd driver-shift-forecast
npm install
npm run dev          # http://localhost:5173
```

Other scripts:

```bash
npm test             # unit tests (Vitest)
npm run build        # production build to dist/
npm run preview      # serve the production build locally
```

No API key or `.env` file is needed.

---

## API

**[Open-Meteo](https://open-meteo.com/)** is free and open-source. It needs no API key and allows browser requests (CORS).
Weather data is licensed **CC BY 4.0**, and the app footer gives attribution.

| Purpose      | Endpoint                                             | Key parameters |
| ------------ | ---------------------------------------------------- | -------------- |
| City search  | `GET https://geocoding-api.open-meteo.com/v1/search` | `name`, `count=8`, `language=en`, `format=json` |
| Forecast     | `GET https://api.open-meteo.com/v1/forecast`         | `latitude`, `longitude`, `hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_gusts_10m,visibility`, `current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m,precipitation`, `temperature_unit=fahrenheit`, `wind_speed_unit=mph`, `precipitation_unit=inch`, `timezone=auto`, `forecast_days=3` |

All network code is in [`src/api/openMeteo.js`](src/api/openMeteo.js).

---

## How the driving score works

Each hour starts at 100 and loses points for hazards. The rules are in
[`src/utils/drivingScore.js`](src/utils/drivingScore.js) and are explained in the app's **How scoring works**
page.

| Condition                                              | Points    |
| ------------------------------------------------------ | --------- |
| Freezing rain / drizzle / fog                          | −60       |
| Thunderstorms or snow                                  | −50       |
| Heavy rain or violent showers                          | −40       |
| Rain, drizzle or showers                               | −25       |
| Fog                                                    | −25       |
| ≥60% / 30–59% chance of precipitation (if not already wet) | −15 / −5 |
| Gusts ≥45 mph / 30–44 mph                              | −25 / −10 |
| Visibility < ½ mi / < 3 mi                             | −25 / −10 |
| ≤32°F with ≥30% chance of precipitation (black ice)    | −15       |

**Good** = 80–100 · **Fair** = 55–79 · **Poor** = below 55.

---

## Project structure

```
src/
├── api/openMeteo.js          # fetch + error handling + response normalising
├── hooks/useApi.js           # idle → loading → success | error, with abort + retry
├── utils/
│   ├── drivingScore.js       # scoring rules + best-window search
│   ├── weatherCodes.js       # WMO code → label, icon, hazard
│   ├── time.js               # local-time formatting (no browser-time-zone drift)
│   ├── format.js             # °F, mph, %, miles display helpers
│   ├── routes.js             # forecast URL builder + coordinate validation
│   └── recentCities.js       # localStorage helpers
├── components/               # NavBar, SearchForm, CityResults, RecentCities, StatusMessage,
│                             # CurrentConditions, HourRow, ScoreBadge, ShiftWindowCard
├── pages/                    # HomePage, ForecastPage, HourlyView, BestHoursView, AboutPage, NotFoundPage
├── App.jsx                   # route map
├── main.jsx                  # entry point (BrowserRouter)
└── index.css                 # all styles
```

### Design decisions

- **One fetch per city.** `ForecastPage` fetches once and passes the data to its child views through
  `<Outlet context>`, so switching tabs doesn't make another request.
- **The URL holds the state.** The search query (`?q=`), coordinates and city name (`?name=`) are all in the
  URL, so any screen can be refreshed or bookmarked.
- **Stale responses can't win.** `useApi` aborts the previous request when the key changes, so a slow old
  search can't overwrite a newer one.
- **Time zones.** Open-Meteo returns times in the city's local time with no offset. Passing them to
  `new Date()` would shift them into the browser's zone, so `time.js` reads them as plain strings.

---

## Testing

`npm test` runs 31 Vitest unit tests covering:

- scoring rules, edge cases (null values, score floor) and best-window selection (ranking, no overlap,
  invalid lengths)
- time formatting, including midnight and day boundaries
- the API layer, with `fetch` mocked: result mapping, "no matches", Open-Meteo error messages, network
  failure and aborted requests

All routes and states were also checked by hand in the browser: search, validation, empty results,
forecast, both tabs, filters, 404, invalid coordinates, and a failed fetch followed by retry.

---

## Challenges

- **Column-shaped data.** Open-Meteo returns separate arrays (`hourly.time[]`, `hourly.temperature_2m[]`, …).
  `normalizeForecast()` turns them into one object per hour, which is much easier to render and test.
- **"No results" isn't an error.** When a city search matches nothing, the API leaves out the `results` key
  instead of returning an empty array. The API layer handles this with `data.results ?? []`.
- **Calibrating the score.** The first version took only 10 points off for steady rain, so a rainy afternoon
  still rated Good. Penalties were raised so rain alone rates Fair and snow, ice or storms rate Poor.

## Known limitations

- The score is a heuristic for planning shifts, **not a safety rating**, and it ignores official alerts and
  road closures.
- Units are US customary (°F, mph, inches). There is no metric toggle yet.
- Forecasts go out about 48 hours. The API returns 3 days, and the app uses only upcoming hours.
- Recent cities are saved per browser and do not sync between devices.

## Possible next steps

- Add National Weather Service alerts for US locations.
- Let drivers adjust the scoring weights, e.g. "I don't mind rain."
- Add a metric units toggle.
- Deploy to Netlify or Vercel.

---

## Author

Christopher (Raz) Rasberry, Flatiron School SE04
