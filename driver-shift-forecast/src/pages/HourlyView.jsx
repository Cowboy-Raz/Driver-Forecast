import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { RATING } from "../utils/drivingScore.js";
import { dayKey, formatDay } from "../utils/time.js";
import HourRow from "../components/HourRow.jsx";
import StatusMessage from "../components/StatusMessage.jsx";

const RANGE_OPTIONS = [12, 24, 48];

/** Split a flat list of hours into [{ day, hours }] groups for day headings. */
function groupByDay(hours) {
  const groups = [];
  for (const hour of hours) {
    const key = dayKey(hour.time);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.hours.push(hour);
    else groups.push({ key, label: formatDay(hour.time), hours: [hour] });
  }
  return groups;
}

function HourlyView() {
  const { upcoming } = useOutletContext();

  // Two controlled inputs: how far ahead to look, and whether to hide good hours.
  const [range, setRange] = useState(24);
  const [roughOnly, setRoughOnly] = useState(false);

  const inRange = upcoming.slice(0, range);
  const visible = roughOnly ? inRange.filter((h) => h.rating !== RATING.GOOD) : inRange;
  const groups = groupByDay(visible);

  return (
    <section className="hourly" aria-labelledby="hourly-heading">
      <div className="toolbar">
        <h2 id="hourly-heading">Hour by hour</h2>
        <div className="toolbar__controls">
          <label>
            Show next{" "}
            <select value={range} onChange={(e) => setRange(Number(e.target.value))}>
              {RANGE_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n} hours
                </option>
              ))}
            </select>
          </label>
          <label className="checkbox">
            <input type="checkbox" checked={roughOnly} onChange={(e) => setRoughOnly(e.target.checked)} />
            Only fair &amp; poor hours
          </label>
        </div>
      </div>

      {visible.length === 0 ? (
        <StatusMessage variant="empty" title={`Clear roads ahead — every hour in the next ${range} rates Good.`}>
          <p>Uncheck the filter to see the full forecast.</p>
        </StatusMessage>
      ) : (
        groups.map((group) => (
          <div key={group.key} className="day-group">
            <h3 className="day-group__label">{group.label}</h3>
            <ul className="hour-list">
              {group.hours.map((hour) => (
                <HourRow key={hour.time} hour={hour} />
              ))}
            </ul>
          </div>
        ))
      )}
    </section>
  );
}

export default HourlyView;
