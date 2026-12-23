import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { searchCities } from "../api/openMeteo.js";
import { useApi } from "../hooks/useApi.js";
import { clearRecentCities, loadRecentCities, saveRecentCity } from "../utils/recentCities.js";
import SearchForm from "../components/SearchForm.jsx";
import CityResults from "../components/CityResults.jsx";
import RecentCities from "../components/RecentCities.jsx";
import StatusMessage from "../components/StatusMessage.jsx";

function HomePage() {
  // The submitted query lives in the URL (?q=...), so results survive a refresh
  // and the browser back button returns to the previous search.
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();

  const [recent, setRecent] = useState(loadRecentCities);

  const { status, data: cities, error, retry } = useApi(
    (signal) => searchCities(query, signal),
    query.length >= 2 ? `search:${query.toLowerCase()}` : null,
  );

  function handleSearch(nextQuery) {
    setSearchParams({ q: nextQuery });
  }

  function handleSelect(city) {
    setRecent(saveRecentCity(city));
  }

  return (
    <div className="home">
      <section className="hero">
        <h1>Plan your shift around the weather.</h1>
        <p className="hero__lead">
          Hour-by-hour driving conditions for rideshare and delivery drivers — rain, snow, ice, wind and
          visibility rolled into one simple score.
        </p>
        <SearchForm initialQuery={query} onSearch={handleSearch} />
      </section>

      <section className="results" aria-live="polite">
        {status === "loading" && <StatusMessage variant="loading" title={`Searching for “${query}”…`} />}

        {status === "error" && (
          <StatusMessage variant="error" title="We couldn't search for cities." onRetry={retry}>
            {error.message}
          </StatusMessage>
        )}

        {status === "success" && cities.length === 0 && (
          <StatusMessage variant="empty" title={`No cities found for “${query}”.`}>
            <p>Check the spelling, or try just the city name without the state.</p>
          </StatusMessage>
        )}

        {status === "success" && cities.length > 0 && (
          <>
            <h2 className="results__heading">
              {cities.length} {cities.length === 1 ? "match" : "matches"} for “{query}”
            </h2>
            <CityResults cities={cities} onSelect={handleSelect} />
          </>
        )}
      </section>

      {status === "idle" && <RecentCities cities={recent} onClear={() => setRecent(clearRecentCities())} />}
    </div>
  );
}

export default HomePage;
