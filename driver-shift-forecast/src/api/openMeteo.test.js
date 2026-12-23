import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchForecast, normalizeForecast, searchCities } from "./openMeteo.js";

function mockFetch(body, { ok = true, status = 200 } = {}) {
  globalThis.fetch = vi.fn().mockResolvedValue({ ok, status, json: () => Promise.resolve(body) });
}

afterEach(() => {
  vi.restoreAllMocks();
  delete globalThis.fetch;
});

describe("searchCities", () => {
  it("maps geocoding results to the app's city shape", async () => {
    mockFetch({
      results: [{ id: 1, name: "Rochester", admin1: "New York", country: "United States", latitude: 43.15, longitude: -77.61 }],
    });
    const [city] = await searchCities("Rochester");
    expect(city).toEqual({
      id: 1,
      name: "Rochester",
      region: "New York",
      country: "United States",
      latitude: 43.15,
      longitude: -77.61,
    });
  });

  it("returns an empty list when the API omits `results` (no matches)", async () => {
    mockFetch({ generationtime_ms: 0.5 });
    await expect(searchCities("zzzzqqq")).resolves.toEqual([]);
  });

  it("encodes the query safely", async () => {
    mockFetch({ results: [] });
    await searchCities("St. John's, NL");
    expect(globalThis.fetch.mock.calls[0][0]).toContain("name=St.+John%27s%2C+NL");
  });
});

describe("fetchForecast", () => {
  it("surfaces Open-Meteo's error reason", async () => {
    mockFetch({ error: true, reason: "Latitude must be in range of -90 to 90°." }, { ok: false, status: 400 });
    await expect(fetchForecast(999, 0)).rejects.toThrow("Latitude must be in range");
  });

  it("turns a network failure into a readable message", async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(fetchForecast(43, -77)).rejects.toThrow("Could not reach the weather service");
  });

  it("lets aborted requests through untouched so the UI can ignore them", async () => {
    const abort = new DOMException("Aborted", "AbortError");
    globalThis.fetch = vi.fn().mockRejectedValue(abort);
    await expect(fetchForecast(43, -77)).rejects.toBe(abort);
  });
});

describe("normalizeForecast", () => {
  it("turns column arrays into one object per hour", () => {
    const result = normalizeForecast({
      timezone: "America/New_York",
      timezone_abbreviation: "EDT",
      current: { time: "2026-10-30T07:00", temperature_2m: 48, weather_code: 3 },
      hourly: {
        time: ["2026-10-30T07:00", "2026-10-30T08:00"],
        temperature_2m: [48, 50],
        precipitation_probability: [10, null],
        weather_code: [3, 61],
      },
    });

    expect(result.timezoneAbbreviation).toBe("EDT");
    expect(result.hours).toHaveLength(2);
    expect(result.hours[1]).toMatchObject({ time: "2026-10-30T08:00", temperature: 50, precipProbability: null, weatherCode: 61 });
    expect(result.hours[0].visibility).toBeNull();
  });
});
