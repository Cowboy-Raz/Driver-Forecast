// Small display helpers. Every one of them tolerates null, because Open-Meteo
// can return null for individual hours (e.g. precipitation probability far out).

const METERS_PER_MILE = 1609.34;
const DASH = "—";

export function formatTemp(value) {
  return value === null || value === undefined ? DASH : `${Math.round(value)}°F`;
}

export function formatPercent(value) {
  return value === null || value === undefined ? DASH : `${Math.round(value)}%`;
}

export function formatMph(value) {
  return value === null || value === undefined ? DASH : `${Math.round(value)} mph`;
}

export function formatVisibility(meters) {
  if (meters === null || meters === undefined) return DASH;
  const miles = meters / METERS_PER_MILE;
  if (miles >= 10) return "10+ mi";
  return `${miles < 1 ? miles.toFixed(1) : Math.round(miles)} mi`;
}

export function formatPlace({ name, region, country }) {
  return [name, region, country].filter(Boolean).join(", ");
}
