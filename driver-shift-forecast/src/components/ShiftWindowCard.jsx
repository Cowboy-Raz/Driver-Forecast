import { formatDay, formatHour, formatHourAfter } from "../utils/time.js";
import ScoreBadge from "./ScoreBadge.jsx";

function ShiftWindowCard({ rank, window }) {
  const { startTime, endTime, averageScore, rating, concerns, worstHour } = window;

  return (
    <li className={`shift-card card shift-card--${rating.toLowerCase()}`}>
      <div className="shift-card__rank" aria-label={`Option ${rank}`}>
        #{rank}
      </div>
      <div className="shift-card__body">
        <p className="shift-card__day">{formatDay(startTime)}</p>
        <p className="shift-card__time">
          {formatHour(startTime)} – {formatHourAfter(endTime)}
        </p>
        {concerns.length === 0 ? (
          <p className="shift-card__note">No weather concerns in this window.</p>
        ) : (
          <p className="shift-card__note">
            Watch for: {concerns.slice(0, 3).join(", ")}
            {worstHour.score < averageScore && (
              <>
                {" "}
                (roughest hour: {formatHour(worstHour.time)}, score {worstHour.score})
              </>
            )}
          </p>
        )}
      </div>
      <ScoreBadge score={averageScore} rating={rating} />
    </li>
  );
}

export default ShiftWindowCard;
