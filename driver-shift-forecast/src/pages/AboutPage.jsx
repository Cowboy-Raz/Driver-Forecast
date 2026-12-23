import { Link } from "react-router-dom";

const RULES = [
  ["Freezing rain, freezing drizzle or freezing fog", "−60"],
  ["Thunderstorms or snow", "−50"],
  ["Heavy rain or violent showers", "−40"],
  ["Rain, drizzle or showers", "−25"],
  ["Fog", "−25"],
  ["60%+ chance of precipitation (when it isn't already wet)", "−15"],
  ["30–59% chance of precipitation", "−5"],
  ["Wind gusts 45+ mph / 30–44 mph", "−25 / −10"],
  ["Visibility under ½ mile / under 3 miles", "−25 / −10"],
  ["32°F or colder with 30%+ chance of precipitation", "−15"],
];

function AboutPage() {
  return (
    <article className="about">
      <h1>How the driving score works</h1>
      <p>
        Every forecast hour starts at <strong>100</strong> and loses points for conditions that make driving slower
        or riskier. The result is rated <span className="pill pill--good">Good</span> (80–100),{" "}
        <span className="pill pill--fair">Fair</span> (55–79) or <span className="pill pill--poor">Poor</span>{" "}
        (below 55).
      </p>

      <table className="rules-table">
        <thead>
          <tr>
            <th scope="col">Condition</th>
            <th scope="col">Points</th>
          </tr>
        </thead>
        <tbody>
          {RULES.map(([condition, points]) => (
            <tr key={condition}>
              <td>{condition}</td>
              <td>{points}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Best shift times</h2>
      <p>
        ShiftCast slides a window of your shift length across the upcoming hours, averages the scores, and shows
        the three best windows that don&apos;t overlap.
      </p>

      <h2>Where the data comes from</h2>
      <p>
        Forecasts and city search come from{" "}
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          Open-Meteo
        </a>
        , a free, open-source weather API. Times are shown in the city&apos;s local time zone.
      </p>

      <p className="about__disclaimer">
        The score is a planning aid, not a safety rating. Always check local road conditions and official alerts.
      </p>

      <Link to="/" className="button button--primary">
        Search a city
      </Link>
    </article>
  );
}

export default AboutPage;
