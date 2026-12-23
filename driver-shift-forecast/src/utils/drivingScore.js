import { describeWeather, HAZARD } from "./weatherCodes.js";

// ---------------------------------------------------------------------------
// Driving score
// ---------------------------------------------------------------------------
// Every hour starts at 100 and loses points for conditions that make driving
// slower or riskier. The rules are deliberately simple and explainable: each
// deduction also produces a short "reason" the UI can show to the driver.
//
// This is a heuristic for planning a shift, not a safety rating.

export const RATING = {
  GOOD: "Good",
  FAIR: "Fair",
  POOR: "Poor",
};

const HAZARD_PENALTY = {
  // Calibrated so that on its own: rain -> Fair, heavy rain -> low Fair,
  // snow / ice / thunderstorms -> Poor. Other factors then stack on top.
  [HAZARD.FOG]: { points: 25, reason: "Fog" },
  [HAZARD.RAIN]: { points: 25, reason: "Rain" },
  [HAZARD.HEAVY_RAIN]: { points: 40, reason: "Heavy rain" },
  [HAZARD.SNOW]: { points: 50, reason: "Snow" },
  [HAZARD.ICE]: { points: 60, reason: "Icy conditions" },
  [HAZARD.STORM]: { points: 50, reason: "Thunderstorms" },
};

const METERS_PER_MILE = 1609.34;

export function ratingFor(score) {
  if (score >= 80) return RATING.GOOD;
  if (score >= 55) return RATING.FAIR;
  return RATING.POOR;
}

/**
 * Score one forecast hour.
 * @param {{precipProbability, precipitation, weatherCode, windGusts, visibility, temperature}} hour
 * @returns {{score: number, rating: string, reasons: string[]}}
 */
export function scoreHour(hour) {
  let score = 100;
  const reasons = [];

  const deduct = (points, reason) => {
    score -= points;
    reasons.push(reason);
  };

  // 1. What kind of weather is it?
  const { hazard } = describeWeather(hour.weatherCode);
  const hazardPenalty = HAZARD_PENALTY[hazard];
  if (hazardPenalty) deduct(hazardPenalty.points, hazardPenalty.reason);

  // 2. How likely is precipitation? (Only when the weather code isn't already wet.)
  const chance = hour.precipProbability ?? 0;
  if (!hazardPenalty && chance >= 60) deduct(15, `${chance}% chance of precipitation`);
  else if (!hazardPenalty && chance >= 30) deduct(5, `${chance}% chance of precipitation`);

  // 3. Wind gusts push vehicles around and bring down branches.
  const gusts = hour.windGusts ?? 0;
  if (gusts >= 45) deduct(25, `Gusts to ${Math.round(gusts)} mph`);
  else if (gusts >= 30) deduct(10, `Gusts to ${Math.round(gusts)} mph`);

  // 4. Visibility (Open-Meteo reports meters).
  if (hour.visibility !== null && hour.visibility !== undefined) {
    const miles = hour.visibility / METERS_PER_MILE;
    if (miles < 0.5) deduct(25, "Very low visibility");
    else if (miles < 3) deduct(10, "Reduced visibility");
  }

  // 5. Below freezing with a real chance of precipitation = possible black ice,
  //    unless the weather code already flagged ice or snow.
  const alreadyWintry = hazard === HAZARD.ICE || hazard === HAZARD.SNOW;
  if (!alreadyWintry && hour.temperature !== null && hour.temperature <= 32 && chance >= 30) {
    deduct(15, "Freezing temps — watch for ice");
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  return { score, rating: ratingFor(score), reasons };
}

/** Attach a score to every hour. */
export function scoreHours(hours) {
  return hours.map((hour) => ({ ...hour, ...scoreHour(hour) }));
}

/**
 * Find the best shift windows of `length` consecutive hours.
 * Windows are ranked by average score; overlapping windows are skipped so the
 * driver sees genuinely different options. Ties go to the earlier window.
 *
 * @param {Array} scoredHours  output of scoreHours(), already filtered to upcoming hours
 * @param {number} length      shift length in hours
 * @param {number} limit       how many windows to return
 */
export function findBestWindows(scoredHours, length, limit = 3) {
  if (!Number.isInteger(length) || length < 1 || scoredHours.length < length) return [];

  const candidates = [];
  for (let start = 0; start + length <= scoredHours.length; start += 1) {
    const slice = scoredHours.slice(start, start + length);
    const average = slice.reduce((sum, h) => sum + h.score, 0) / length;
    candidates.push({ start, end: start + length - 1, average, hours: slice });
  }

  candidates.sort((a, b) => b.average - a.average || a.start - b.start);

  const chosen = [];
  for (const candidate of candidates) {
    const overlaps = chosen.some((c) => candidate.start <= c.end && c.start <= candidate.end);
    if (!overlaps) chosen.push(candidate);
    if (chosen.length === limit) break;
  }

  return chosen.map((c) => ({
    startTime: c.hours[0].time,
    endTime: c.hours[c.hours.length - 1].time,
    averageScore: Math.round(c.average),
    rating: ratingFor(Math.round(c.average)),
    worstHour: c.hours.reduce((worst, h) => (h.score < worst.score ? h : worst)),
    concerns: summarizeConcerns(c.hours),
  }));
}

/** Unique reasons across a set of hours, most frequent first. */
export function summarizeConcerns(hours) {
  const counts = new Map();
  for (const hour of hours) {
    for (const reason of hour.reasons) {
      // Collapse "Gusts to 34 mph" / "Gusts to 38 mph" into one concern.
      const key = reason.replace(/\d+/g, "#");
      const entry = counts.get(key) ?? { reason, count: 0 };
      entry.count += 1;
      counts.set(key, entry);
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count).map((e) => e.reason);
}
