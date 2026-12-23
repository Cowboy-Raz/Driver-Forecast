import { Link } from "react-router-dom";
import { formatPlace } from "../utils/format.js";
import { forecastPath } from "../utils/routes.js";

function CityResults({ cities, onSelect }) {
  return (
    <ul className="city-list" aria-label="Matching cities">
      {cities.map((city) => (
        <li key={city.id}>
          <Link className="city-list__item" to={forecastPath(city)} onClick={() => onSelect(city)}>
            <span className="city-list__name">{city.name}</span>
            <span className="city-list__meta">
              {formatPlace({ region: city.region, country: city.country }) || "—"}
            </span>
            <span className="city-list__arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default CityResults;
