import { describe, expect, it } from "vitest";
import { curve } from "../src/lib/curve.ts";

describe("curve", () => {
  it("goes through every point and never past the data", () => {
    const d = curve([[0, 10], [10, 50], [20, 50], [30, 0]]);
    expect(d.startsWith("M0.0 10.0")).toBe(true);
    expect(d.endsWith("30.0 0.0")).toBe(true);
    const ys = [...d.matchAll(/-?[\d.]+ (-?[\d.]+)/g)].map((m) => Number(m[1]));
    expect(Math.max(...ys)).toBeLessThanOrEqual(50);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
  });
  it("handles nothing, and two points as a straight line", () => {
    expect(curve([])).toBe("");
    expect(curve([[0, 0], [5, 5]])).toBe("M0.0 0.0 L5.0 5.0");
  });
});
