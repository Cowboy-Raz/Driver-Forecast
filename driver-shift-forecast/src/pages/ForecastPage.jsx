import { useMemo } from "react";
import { Link, NavLink, Outlet, useParams, useSearchParams } from "react-router-dom";
import { fetchForecast } from "../api/openMeteo.js";
import { useApi } from "../hooks/useApi.js";
import { scoreHours } from "../utils/drivingScore.js";
import { upcomingHours } from "../utils/time.js";
import { parseCoordinates } from "../utils/routes.js";
import CurrentConditions from "../components/CurrentConditions.jsx";
import StatusMessage from "../components/StatusMessage.jsx";

// How far ahead the child views can look. The API returns 3 days (72 hours);
// 48 upcoming hours always fits, whatever time of day the user opens the app.
const LOOKAHEAD_HOURS = 48;

/**
 * Parent route for one city. It fetches the forecast once and shares it with
 * its child views (Hourly, Best Hours) through <Outlet context>, so switching
 * tabs doesn't trigger another network request.
 */
function ForecastPage() {
  const { lat, lon } = useParams();
  const [searchParams] = useSearchParams();
  const coords = parseCoordinates(lat, lon);
  const placeName = searchParams.get("name") || (coords ? `${coords.latitude}, ${coords.longitude}` : "");

  // Hooks must run on every render, so an invalid URL passes a null key (stays idle).
  const { status, data: forecast, error, retry } = useApi(
    (signal) => fetchForecast(coords.latitude, coords.longitude, signal),
    coords ? `forecast:${coords.latitude},${coords.longitude}` : null,
  );

  const upcoming = useMemo(() => {
    if (!forecast) return [];
    return upcomingHours(scoreHours(forecast.hours), forecast.current?.time, LOOKAHEAD_HOURS);
  }, [forecast]);

  if (!coords) {
    return (
      <StatusMessage variant="error" title="That location link isn't valid.">
        <Link to="/">Search for a city instead</Link>
      </StatusMessage>
    );
  }

  const base = `/forecast/${lat}/${lon}`;
  const search = searchParams.toString() ? `?${searchParams}` : "";

  return (
    <div className="forecast">
      <div className="forecast__header">
        <Link to="/" className="back-link">
          ← New search
        </Link>
        <h1>{placeName}</h1>
      </div>

      {status === "loading" && <StatusMessage variant="loading" title="Loading the forecast…" />}

      {status === "error" && (
        <StatusMessage variant="error" title="We couldn't load the forecast." onRetry={retry}>
          {error.message}
        </StatusMessage>
      )}

      {status === "success" && upcoming.length === 0 && (
        <StatusMessage variant="empty" title="No forecast hours came back for this location.">
          <p>Try again in a few minutes, or pick a nearby city.</p>
        </StatusMessage>
      )}

      {status === "success" && upcoming.length > 0 && (
        <>
          <CurrentConditions
            current={forecast.current}
            nowHour={upcoming[0]}
            timezoneAbbreviation={forecast.timezoneAbbreviation}
          />

          <nav className="tabs" aria-label="Forecast views">
            <NavLink to={`${base}${search}`} end className="tabs__tab">
              Hour by hour
            </NavLink>
            <NavLink to={`${base}/best-hours${search}`} className="tabs__tab">
              Best shift times
            </NavLink>
          </nav>

          <Outlet context={{ forecast, upcoming }} />
        </>
      )}
    </div>
  );
}

export default ForecastPage;
