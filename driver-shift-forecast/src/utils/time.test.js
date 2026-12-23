import { describe, expect, it } from "vitest";
import { dayKey, floorToHour, formatDay, formatHour, formatHourAfter, upcomingHours } from "./time.js";

describe("formatHour", () => {
  it.each([
    ["2026-10-30T00:00", "12 AM"],
    ["2026-10-30T09:00", "9 AM"],
    ["2026-10-30T12:00", "12 PM"],
    ["2026-10-30T23:00", "11 PM"],
  ])("%s -> %s", (input, expected) => {
    expect(formatHour(input)).toBe(expected);
  });
});

describe("formatDay", () => {
  it("formats the city's local date without shifting to the browser's time zone", () => {
    expect(formatDay("2026-10-30T23:00")).toBe("Fri, Oct 30");
    expect(formatDay("2026-11-01T00:00")).toBe("Sun, Nov 1");
  });
});

describe("formatHourAfter", () => {
  it("wraps past midnight", () => {
    expect(formatHourAfter("2026-10-30T23:00")).toBe("12 AM");
    expect(formatHourAfter("2026-10-30T13:00")).toBe("2 PM");
  });
});

describe("upcomingHours", () => {
  const hours = ["06", "07", "08", "09", "10"].map((h) => ({ time: `2026-10-30T${h}:00` }));

  it("starts at the current hour, even mid-hour", () => {
    const result = upcomingHours(hours, "2026-10-30T07:45", 3);
    expect(result.map((h) => h.time)).toEqual(["2026-10-30T07:00", "2026-10-30T08:00", "2026-10-30T09:00"]);
  });

  it("falls back to the start of the list when current time is unknown", () => {
    expect(upcomingHours(hours, undefined, 2)).toHaveLength(2);
  });
});

describe("small helpers", () => {
  it("floorToHour and dayKey read straight from the string", () => {
    expect(floorToHour("2026-10-30T14:37")).toBe("2026-10-30T14:00");
    expect(dayKey("2026-10-30T14:37")).toBe("2026-10-30");
  });
});
