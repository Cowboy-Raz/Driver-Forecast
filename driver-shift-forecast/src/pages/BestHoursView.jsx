import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { findBestWindows, RATING } from "../utils/drivingScore.js";
import { formatDay, formatHour } from "../utils/time.js";
import ShiftWindowCard from "../components/ShiftWindowCard.jsx";
import StatusMessage from "../components/StatusMessage.jsx";

const SHIFT_LENGTHS = [2, 4, 6, 8];
const SEARCH_WINDOWS = [24, 48];

function BestHoursView() {
  const { upcoming } = useOutletContext();

  const [shiftLength, setShiftLength] = useState(4);
  const [searchWithin, setSearchWithin] = useState(24);

  const candidates = upcoming.slice(0, searchWithin);
  const windows = findBestWindows(candidates, shiftLength, 3);
  const avoid = candidates.filter((h) => h.rating === RATING.POOR);

  return (
    <section className="best" aria-labelledby="best-heading">
      <div className="toolbar">
        <h2 id="best-heading">Best shift times</h2>
        <div className="toolbar__controls">
          <label>
            Shift length{" "}
            <select value={shiftLength} onChange={(e) => setShiftLength(Number(e.target.value))}>
              {SHIFT_LENGTHS.map((n) => (
                <option key={n} value={n}>
                  {n} hours
                </option>
              ))}
            </select>
          </label>
          <label>
            Within the next{" "}
            <select value={searchWithin} onChange={(e) => setSearchWithin(Number(e.target.value))}>
              {SEARCH_WINDOWS.map((n) => (
                <option key={n} value={n}>
                  {n} hours
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {windows.length === 0 ? (
        <StatusMessage variant="empty" title="Not enough forecast hours for that shift length.">
          <p>Try a shorter shift, or look further ahead.</p>
        </StatusMessage>
      ) : (
        <ol className="shift-list">
          {windows.map((window, i) => (
            <ShiftWindowCard key={window.startTime} rank={i + 1} window={window} />
          ))}
        </ol>
      )}

      <div className="avoid card">
        <h3>Hours to avoid</h3>
        {avoid.length === 0 ? (
          <p>No hours rate Poor in the next {searchWithin} hours. 🎉</p>
        ) : (
          <ul className="chip-list">
            {avoid.map((h) => (
              <li key={h.time} className="chip chip--poor" title={h.reasons.join(", ")}>
                {formatDay(h.time).split(",")[0]} {formatHour(h.time)} · {h.reasons[0]}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default BestHoursView;
