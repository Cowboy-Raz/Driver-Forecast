// WMO weather interpretation codes, as used by Open-Meteo.
// Each code maps to a short label, an icon, and a "hazard" category that the
// driving score uses. Grouping codes by hazard keeps the scoring rules readable.

export const HAZARD = {
  NONE: "none",
  FOG: "fog",
  RAIN: "rain",
  HEAVY_RAIN: "heavy-rain",
  SNOW: "snow",
  ICE: "ice",
  STORM: "storm",
};

const CODES = {
  0: { label: "Clear sky", icon: "☀️", hazard: HAZARD.NONE },
  1: { label: "Mainly clear", icon: "🌤️", hazard: HAZARD.NONE },
  2: { label: "Partly cloudy", icon: "⛅", hazard: HAZARD.NONE },
  3: { label: "Overcast", icon: "☁️", hazard: HAZARD.NONE },
  45: { label: "Fog", icon: "🌫️", hazard: HAZARD.FOG },
  48: { label: "Freezing fog", icon: "🌫️", hazard: HAZARD.ICE },
  51: { label: "Light drizzle", icon: "🌦️", hazard: HAZARD.RAIN },
  53: { label: "Drizzle", icon: "🌦️", hazard: HAZARD.RAIN },
  55: { label: "Heavy drizzle", icon: "🌧️", hazard: HAZARD.RAIN },
  56: { label: "Freezing drizzle", icon: "🧊", hazard: HAZARD.ICE },
  57: { label: "Heavy freezing drizzle", icon: "🧊", hazard: HAZARD.ICE },
  61: { label: "Light rain", icon: "🌦️", hazard: HAZARD.RAIN },
  63: { label: "Rain", icon: "🌧️", hazard: HAZARD.RAIN },
  65: { label: "Heavy rain", icon: "🌧️", hazard: HAZARD.HEAVY_RAIN },
  66: { label: "Freezing rain", icon: "🧊", hazard: HAZARD.ICE },
  67: { label: "Heavy freezing rain", icon: "🧊", hazard: HAZARD.ICE },
  71: { label: "Light snow", icon: "🌨️", hazard: HAZARD.SNOW },
  73: { label: "Snow", icon: "🌨️", hazard: HAZARD.SNOW },
  75: { label: "Heavy snow", icon: "❄️", hazard: HAZARD.SNOW },
  77: { label: "Snow grains", icon: "🌨️", hazard: HAZARD.SNOW },
  80: { label: "Light showers", icon: "🌦️", hazard: HAZARD.RAIN },
  81: { label: "Showers", icon: "🌧️", hazard: HAZARD.RAIN },
  82: { label: "Violent showers", icon: "⛈️", hazard: HAZARD.HEAVY_RAIN },
  85: { label: "Snow showers", icon: "🌨️", hazard: HAZARD.SNOW },
  86: { label: "Heavy snow showers", icon: "❄️", hazard: HAZARD.SNOW },
  95: { label: "Thunderstorm", icon: "⛈️", hazard: HAZARD.STORM },
  96: { label: "Thunderstorm with hail", icon: "⛈️", hazard: HAZARD.STORM },
  99: { label: "Severe thunderstorm with hail", icon: "⛈️", hazard: HAZARD.STORM },
};

const UNKNOWN = { label: "Unknown conditions", icon: "❔", hazard: HAZARD.NONE };

export function describeWeather(code) {
  return CODES[code] ?? UNKNOWN;
}
