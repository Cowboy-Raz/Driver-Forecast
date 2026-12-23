import { Link } from "react-router-dom";
import { forecastPath } from "../utils/routes.js";

function RecentCities({ cities, onClear }) {
  if (cities.length === 0) return null;

  return (
    <section className="recent" aria-labelledby="recent-heading">
      <div className="recent__header">
        <h2 id="recent-heading">Recent cities</h2>
        <button type="button" className="button button--link" onClick={onClear}>
          Clear
        </button>
      </div>
      <ul className="chip-list">
        {cities.map((city) => (
          <li key={`${city.latitude},${city.longitude}`}>
            <Link className="chip" to={forecastPath(city)}>
              {city.name}
              {city.region ? `, ${city.region}` : ""}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default RecentCities;
