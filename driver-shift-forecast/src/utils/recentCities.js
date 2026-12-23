// Remember the last few cities a driver opened, so they can jump back in
// with one tap. localStorage can be unavailable (private browsing, blocked
// storage), so every access is wrapped and failures fall back to "no history".

const STORAGE_KEY = "shiftcast:recent-cities";
const MAX_RECENT = 5;

export function loadRecentCities() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRecentCity(city) {
  const others = loadRecentCities().filter(
    (c) => !(c.latitude === city.latitude && c.longitude === city.longitude),
  );
  const next = [city, ...others].slice(0, MAX_RECENT);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: history is a convenience, so ignore.
  }
  return next;
}

export function clearRecentCities() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return [];
}
