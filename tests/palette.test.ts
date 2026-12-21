import { describe, expect, it } from "vitest";
import { palette, SHADES, hexToOklch } from "../scripts/palette.mjs";
import { light } from "../scripts/tokens.mjs";

const families = Object.keys(palette);

describe("palette", () => {
  it("has 22 families in A to Z order, each with 11 shades", () => {
    expect(families).toHaveLength(22);
    expect([...families].sort()).toEqual(families);
    for (const f of families) expect(Object.keys(palette[f]).map(Number)).toEqual(SHADES);
  });

  it("gets darker at every step in every family", () => {
    for (const f of families) {
      const ls = SHADES.map((s) => hexToOklch(palette[f][s]).l);
      ls.slice(1).forEach((l, i) => expect(l, `${f}-${SHADES[i + 1]}`).toBeLessThan(ls[i] - 0.02));
    }
  });

  it("holds Neev's own colours exactly, so meaning tokens sit on the palette", () => {
    const all = new Set(families.flatMap((f) => Object.values(palette[f])));
    for (const key of ["accent", "danger", "success", "warning", "info", "ink", "ink-2", "ink-3", "line", "bg", "chart-2", "chart-3", "chart-4", "rating"] as const) {
      expect(all.has((light as Record<string, string>)[key]), key).toBe(true);
    }
  });

  it("uses valid six-digit hex values", () => {
    for (const f of families) for (const v of Object.values(palette[f])) expect(v).toMatch(/^#[0-9a-f]{6}$/);
  });
});
