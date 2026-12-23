// Open-Meteo (with timezone=auto) returns local times for the city as strings
// like "2026-10-30T14:00" — no offset attached. Parsing those with `new Date()`
// would silently shift them into the *browser's* time zone, so these helpers
// read the parts straight from the string instead.

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parts(isoLocal) {
  const [date, clock = "00:00"] = isoLocal.split("T");
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = clock.split(":").map(Number);
  return { year, month, day, hour, minute };
}

/** "2026-10-30T14:00" -> "2 PM" */
export function formatHour(isoLocal) {
  const { hour } = parts(isoLocal);
  const suffix = hour < 12 ? "AM" : "PM";
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelve} ${suffix}`;
}

/** "2026-10-30T14:00" -> "Fri, Oct 30" (weekday computed in UTC so it can't drift) */
export function formatDay(isoLocal) {
  const { year, month, day } = parts(isoLocal);
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${weekday}, ${MONTHS[month - 1]} ${day}`;
}

/** "2026-10-30T14:00" -> "2026-10-30" */
export function dayKey(isoLocal) {
  return isoLocal.slice(0, 10);
}

/** "2026-10-30T14:37" -> "2026-10-30T14:00" */
export function floorToHour(isoLocal) {
  return `${isoLocal.slice(0, 13)}:00`;
}

/**
 * Hours from the current hour onward. Works on the raw strings, which sort
 * correctly because they share one fixed format.
 */
export function upcomingHours(hours, currentTime, count) {
  if (!currentTime) return hours.slice(0, count);
  const start = floorToHour(currentTime);
  return hours.filter((h) => h.time >= start).slice(0, count);
}

/** One hour after `isoLocal`, formatted ("2026-10-30T23:00" -> "12 AM"). */
export function formatHourAfter(isoLocal) {
  const { hour } = parts(isoLocal);
  const next = (hour + 1) % 24;
  return formatHour(`2000-01-01T${String(next).padStart(2, "0")}:00`);
}
