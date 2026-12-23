import { describeWeather } from "../utils/weatherCodes.js";
import { formatMph, formatPercent, formatTemp, formatVisibility } from "../utils/format.js";
import { formatHour } from "../utils/time.js";
import ScoreBadge from "./ScoreBadge.jsx";

function HourRow({ hour }) {
  const weather = describeWeather(hour.weatherCode);
  // Don't repeat "Rain" under a row that already says "Rain".
  const extraReasons = hour.reasons.filter((reason) => reason !== weather.label);

  return (
    <li className={`hour-row hour-row--${hour.rating.toLowerCase()}`}>
      <span className="hour-row__time">{formatHour(hour.time)}</span>
      <span className="hour-row__weather">
        <span aria-hidden="true">{weather.icon}</span> {weather.label}
      </span>
      <span className="hour-row__stats">
        <span className="hour-row__stat" title="Temperature">
          {formatTemp(hour.temperature)}
        </span>
        <span className="hour-row__stat" title="Chance of precipitation">
          💧 {formatPercent(hour.precipProbability)}
        </span>
        <span className="hour-row__stat" title="Wind gusts">
          💨 {formatMph(hour.windGusts)}
        </span>
        <span className="hour-row__stat" title="Visibility">
          👁 {formatVisibility(hour.visibility)}
        </span>
      </span>
      <span className="hour-row__score">
        <ScoreBadge score={hour.score} rating={hour.rating} size="sm" />
      </span>
      {extraReasons.length > 0 && <span className="hour-row__reasons">{extraReasons.join(" · ")}</span>}
    </li>
  );
}

export default HourRow;
