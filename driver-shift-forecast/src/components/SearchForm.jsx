import { useEffect, useState } from "react";

const MIN_LENGTH = 2;

/**
 * Controlled search input. The parent owns *submitted* searches (via the URL);
 * this component owns what the user is currently typing.
 */
function SearchForm({ initialQuery = "", onSearch }) {
  const [query, setQuery] = useState(initialQuery);
  const [touched, setTouched] = useState(false);

  // Keep the box in sync when the URL changes (e.g. browser back button).
  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const trimmed = query.trim();
  const tooShort = trimmed.length < MIN_LENGTH;

  function handleSubmit(event) {
    event.preventDefault();
    setTouched(true);
    if (tooShort) return;
    onSearch(trimmed);
  }

  return (
    <form className="search-form" onSubmit={handleSubmit} role="search" noValidate>
      <label htmlFor="city-search" className="search-form__label">
        Where are you driving today?
      </label>
      <div className="search-form__row">
        <input
          id="city-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. Rochester, NY"
          autoComplete="off"
          aria-invalid={touched && tooShort}
          aria-describedby="city-search-hint"
        />
        <button type="submit" className="button button--primary">
          Search
        </button>
      </div>
      <p id="city-search-hint" className={`search-form__hint ${touched && tooShort ? "is-error" : ""}`}>
        {touched && tooShort
          ? `Type at least ${MIN_LENGTH} letters of a city name.`
          : "Tip: add a state or country to narrow it down — “Portland, ME”."}
      </p>
    </form>
  );
}

export default SearchForm;
