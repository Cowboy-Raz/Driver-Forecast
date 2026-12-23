import { describeWeather } from "../utils/weatherCodes.js";
import { formatMph, formatTemp } from "../utils/format.js";
import { formatDay, formatHour } from "../utils/time.js";
import ScoreBadge from "./ScoreBadge.jsx";

/**
 * Snapshot card: what it's like outside right now, plus the score for the
 * current hour (the first upcoming hour).
 */
function CurrentConditions({ current, nowHour, timezoneAbbreviation }) {
  if (!current) return null;
  const weather = describeWeather(current.weatherCode);

  return (
    <section className="current card" aria-label="Current conditions">
      <div className="current__icon" aria-hidden="true">
        {weather.icon}
      </div>
      <div className="current__main">
        <p className="current__time">
          Now · {formatDay(current.time)}, {formatHour(current.time)} {timezoneAbbreviation}
        </p>
        <p className="current__temp">{formatTemp(current.temperature)}</p>
        <p className="current__label">
          {weather.label} · feels like {formatTemp(current.feelsLike)}
        </p>
      </div>
      <dl className="current__stats">
        <div>
          <dt>Wind</dt>
          <dd>{formatMph(current.windSpeed)}</dd>
        </div>
        <div>
          <dt>Gusts</dt>
          <dd>{formatMph(current.windGusts)}</dd>
        </div>
        {nowHour && (
          <div>
            <dt>This hour</dt>
            <dd>
              <ScoreBadge score={nowHour.score} rating={nowHour.rating} size="sm" />
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}

export default CurrentConditions;
