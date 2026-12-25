import { describe, expect, test } from "bun:test";

import { lessons, series, sheikhs } from "./content";

describe("Rifqah placeholder content", () => {
  test("seeds the requested number of explicitly-placeholder records", () => {
    expect(sheikhs).toHaveLength(3);
    expect(series).toHaveLength(5);
    expect(lessons).toHaveLength(20);
    expect(sheikhs.every((item) => item.name.startsWith("["))).toBe(true);
    expect(series.every((item) => item.title.startsWith("["))).toBe(true);
    expect(lessons.every((item) => item.title.startsWith("["))).toBe(true);
  });

  test("links every series and lesson to a seeded sheikh", () => {
    const sheikhIds = new Set(sheikhs.map((item) => item.id));
    const seriesById = new Map(series.map((item) => [item.id, item]));
    expect(series.every((item) => sheikhIds.has(item.sheikhId))).toBe(true);
    expect(lessons.every((item) => {
      const parentSeries = seriesById.get(item.seriesId);
      return sheikhIds.has(item.sheikhId) && parentSeries?.sheikhId === item.sheikhId;
    })).toBe(true);
  });
});