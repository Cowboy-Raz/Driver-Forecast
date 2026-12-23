import { describe, expect, it } from "vitest";
import { findBestWindows, RATING, scoreHour, scoreHours, summarizeConcerns } from "./drivingScore.js";

const clearHour = {
  time: "2026-10-30T12:00",
  temperature: 55,
  precipProbability: 0,
  precipitation: 0,
  weatherCode: 0,
  windGusts: 8,
  visibility: 24000,
};

describe("scoreHour", () => {
  it("gives a clear, calm hour a perfect Good score with no reasons", () => {
    expect(scoreHour(clearHour)).toEqual({ score: 100, rating: RATING.GOOD, reasons: [] });
  });

  it("rates rain on its own as Fair, not Good", () => {
    const { score, rating } = scoreHour({ ...clearHour, weatherCode: 63, precipProbability: 80 });
    expect(score).toBe(75);
    expect(rating).toBe(RATING.FAIR);
  });

  it("rates snow on its own as Poor", () => {
    const { score, rating, reasons } = scoreHour({ ...clearHour, weatherCode: 73, precipProbability: 90 });
    expect(score).toBe(50);
    expect(rating).toBe(RATING.POOR);
    expect(reasons).toContain("Snow");
  });

  it("does not double-count precipitation chance when the code is already wet", () => {
    const { reasons } = scoreHour({ ...clearHour, weatherCode: 63, precipProbability: 95 });
    expect(reasons).toEqual(["Rain"]);
  });

  it("stacks independent hazards and rates the result Poor", () => {
    const { score, rating } = scoreHour({
      ...clearHour,
      weatherCode: 61, // light rain -25
      windGusts: 50, // -25
      visibility: 600, // < 0.5 mi, -25
    });
    expect(score).toBe(25);
    expect(rating).toBe(RATING.POOR);
  });

  it("flags possible black ice when it's freezing and precipitation is likely", () => {
    const { reasons } = scoreHour({ ...clearHour, temperature: 30, precipProbability: 40, weatherCode: 3 });
    expect(reasons).toContain("Freezing temps — watch for ice");
  });

  it("never goes below zero", () => {
    const { score } = scoreHour({
      ...clearHour,
      weatherCode: 67,
      windGusts: 60,
      visibility: 100,
      temperature: 20,
      precipProbability: 100,
    });
    expect(score).toBeGreaterThanOrEqual(0);
  });

  it("treats null values from the API as 'no penalty' instead of crashing", () => {
    const result = scoreHour({ ...clearHour, precipProbability: null, windGusts: null, visibility: null });
    expect(result.score).toBe(100);
  });
});

describe("findBestWindows", () => {
  // Scores by hour index: two good stretches separated by a storm.
  const scores = [90, 95, 40, 30, 100, 100, 100, 85];
  const hours = scores.map((score, i) => ({
    time: `2026-10-30T${String(i).padStart(2, "0")}:00`,
    score,
    rating: score >= 80 ? RATING.GOOD : RATING.POOR,
    reasons: score < 80 ? ["Thunderstorms"] : [],
  }));

  it("returns the highest-scoring window first", () => {
    const [best] = findBestWindows(hours, 3);
    expect(best.startTime).toBe("2026-10-30T04:00");
    expect(best.averageScore).toBe(100);
  });

  it("never returns overlapping windows", () => {
    const windows = findBestWindows(hours, 2, 3);
    const starts = windows.map((w) => Number(w.startTime.slice(11, 13)));
    for (let i = 0; i < starts.length; i += 1) {
      for (let j = i + 1; j < starts.length; j += 1) {
        expect(Math.abs(starts[i] - starts[j])).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("returns an empty list when the shift is longer than the forecast", () => {
    expect(findBestWindows(hours, 12)).toEqual([]);
  });

  it("rejects nonsense shift lengths", () => {
    expect(findBestWindows(hours, 0)).toEqual([]);
    expect(findBestWindows(hours, 2.5)).toEqual([]);
  });

  it("reports concerns from the hours inside the window", () => {
    const windows = findBestWindows(hours, 8, 1);
    expect(windows[0].concerns).toEqual(["Thunderstorms"]);
  });
});

describe("summarizeConcerns", () => {
  it("merges reasons that differ only by numbers and sorts by frequency", () => {
    const concerns = summarizeConcerns([
      { reasons: ["Gusts to 34 mph"] },
      { reasons: ["Gusts to 38 mph", "Rain"] },
      { reasons: ["Gusts to 31 mph"] },
    ]);
    expect(concerns).toEqual(["Gusts to 34 mph", "Rain"]);
  });
});

describe("scoreHours", () => {
  it("keeps the original hour fields alongside the score", () => {
    const [scored] = scoreHours([clearHour]);
    expect(scored.time).toBe(clearHour.time);
    expect(scored.score).toBe(100);
  });
});
