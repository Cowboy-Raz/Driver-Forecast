import { formatPlace } from "./format.js";

// One place that knows how forecast URLs are built, so links, navigation
// and "recent cities" can never disagree about the format.
//
// The city name travels in the query string (?name=...) so a page refresh
// or a shared link still shows a readable title without another API call.

export function forecastPath(city, view = "") {
  const lat = Number(city.latitude).toFixed(4);
  const lon = Number(city.longitude).toFixed(4);
  const suffix = view ? `/${view}` : "";
  const name = encodeURIComponent(formatPlace(city));
  return `/forecast/${lat}/${lon}${suffix}?name=${name}`;
}

/** Validate route params; returns numbers or null if they aren't real coordinates. */
export function parseCoordinates(latParam, lonParam) {
  const latitude = Number(latParam);
  const longitude = Number(lonParam);
  const valid =
    latParam !== undefined &&
    lonParam !== undefined &&
    latParam.trim() !== "" &&
    lonParam.trim() !== "" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180;
  return valid ? { latitude, longitude } : null;
}
