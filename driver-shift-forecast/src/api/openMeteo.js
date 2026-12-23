// All network access to Open-Meteo lives in this file.
// Components never call fetch() directly; they call these functions,
// which return clean, app-shaped data (or throw a readable Error).

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

const HOURLY_FIELDS = [
  "temperature_2m",
  "precipitation_probability",
  "precipitation",
  "weather_code",
  "wind_gusts_10m",
  "visibility",
];

const CURRENT_FIELDS = [
  "temperature_2m",
  "apparent_temperature",
  "weather_code",
  "wind_speed_10m",
  "wind_gusts_10m",
  "precipitation",
];

/**
 * Fetch a URL and parse JSON, turning every failure mode into an Error
 * with a message that is safe to show the user.
 */
async function getJson(url, signal) {
  let response;
  try {
    response = await fetch(url, { signal });
  } catch (err) {
    if (err.name === "AbortError") throw err; // let callers ignore cancelled requests
    throw new Error("Could not reach the weather service. Check your connection and try again.");
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    // Non-JSON body: fall through to the status check below.
  }

  // Open-Meteo reports bad input as { error: true, reason: "..." } with a 400.
  if (!response.ok || body?.error) {
    const reason = body?.reason ? `: ${body.reason}` : "";
    throw new Error(`Weather service error (${response.status})${reason}`);
  }

  if (body === null) {
    throw new Error("The weather service sent an unreadable response.");
  }

  return body;
}

/**
 * Search for cities by name.
 * @returns {Promise<Array<{id, name, region, country, latitude, longitude}>>}
 */
export async function searchCities(query, signal) {
  const params = new URLSearchParams({
    name: query,
    count: "8",
    language: "en",
    format: "json",
  });

  const data = await getJson(`${GEOCODING_URL}?${params}`, signal);

  // When nothing matches, Open-Meteo omits the `results` key entirely.
  return (data.results ?? []).map((place) => ({
    id: place.id,
    name: place.name,
    region: place.admin1 ?? "",
    country: place.country ?? "",
    latitude: place.latitude,
    longitude: place.longitude,
  }));
}

/**
 * Fetch current conditions plus a 3-day hourly forecast.
 * Units are US customary (°F, mph, inches) because the target user is a US driver.
 * `timezone=auto` makes every timestamp local to the city, not to the browser.
 */
export async function fetchForecast(latitude, longitude, signal) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    hourly: HOURLY_FIELDS.join(","),
    current: CURRENT_FIELDS.join(","),
    temperature_unit: "fahrenheit",
    wind_speed_unit: "mph",
    precipitation_unit: "inch",
    timezone: "auto",
    forecast_days: "3",
  });

  const data = await getJson(`${FORECAST_URL}?${params}`, signal);
  return normalizeForecast(data);
}

/**
 * Convert Open-Meteo's column-shaped arrays (hourly.time[], hourly.temperature_2m[], ...)
 * into an array of hour objects, which is much easier to render and test.
 */
export function normalizeForecast(data) {
  const hourly = data.hourly ?? {};
  const times = hourly.time ?? [];

  const hours = times.map((time, i) => ({
    time,
    temperature: hourly.temperature_2m?.[i] ?? null,
    precipProbability: hourly.precipitation_probability?.[i] ?? null,
    precipitation: hourly.precipitation?.[i] ?? null,
    weatherCode: hourly.weather_code?.[i] ?? null,
    windGusts: hourly.wind_gusts_10m?.[i] ?? null,
    visibility: hourly.visibility?.[i] ?? null,
  }));

  const current = data.current
    ? {
        time: data.current.time,
        temperature: data.current.temperature_2m,
        feelsLike: data.current.apparent_temperature,
        weatherCode: data.current.weather_code,
        windSpeed: data.current.wind_speed_10m,
        windGusts: data.current.wind_gusts_10m,
        precipitation: data.current.precipitation,
      }
    : null;

  return {
    timezone: data.timezone ?? "",
    timezoneAbbreviation: data.timezone_abbreviation ?? "",
    current,
    hours,
  };
}
