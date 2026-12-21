import { describe, expect, it } from "vitest";
import { palette, SHADES, CORE, WHEEL, hexToOklch } from "../scripts/palette.mjs";
import { light } from "../scripts/tokens.mjs";

const families = Object.keys(palette);

describe("palette", () => {
  it("has 26 families in A to Z order, each with 21 shades: 546 colours", () => {
    expect(families).toHaveLength(26);
    expect(families.length * SHADES.length).toBe(546);
    expect(CORE.every((c) => SHADES.includes(c))).toBe(true);
    expect([...families].sort()).toEqual(families);
    for (const f of families) expect(Object.keys(palette[f]).map(Number)).toEqual(SHADES);
  });

  it("gets darker at every step in every family", () => {
    for (const f of families) {
      const ls = SHADES.map((s) => hexToOklch(palette[f][s]).l);
      ls.slice(1).forEach((l, i) => expect(l, `${f}-${SHADES[i + 1]}`).toBeLessThan(ls[i] - 0.004));
    }
  });

  it("holds Neev's own colours exactly, so meaning tokens sit on the palette", () => {
    const all = new Set(families.flatMap((f) => Object.values(palette[f])));
    for (const key of ["accent", "danger", "success", "warning", "info", "ink", "ink-2", "ink-3", "line", "bg", "chart-2", "chart-3", "chart-4", "rating"] as const) {
      expect(all.has((light as Record<string, string>)[key]), key).toBe(true);
    }
  });

  it("keeps the core shades Neev shipped before", () => {
    expect(palette.purple["700"]).toBe("#7a3fb8");
    expect(palette.red["700"]).toBe("#b3261e");
    expect(palette.amber["700"]).toBe("#9a5b00");
    expect(palette.gray["950"]).toBe("#2e2e2e");
  });

  it("names a palette family for every colour on the wheel: 3 primary, 3 secondary, 6 tertiary", () => {
    expect(Object.keys(WHEEL.primary)).toHaveLength(3);
    expect(Object.keys(WHEEL.secondary)).toHaveLength(3);
    expect(Object.keys(WHEEL.tertiary)).toHaveLength(6);
    for (const group of Object.values(WHEEL)) for (const fam of Object.values(group)) expect(families).toContain(fam);
  });

  it("uses valid six-digit hex values", () => {
    for (const f of families) for (const v of Object.values(palette[f])) expect(v).toMatch(/^#[0-9a-f]{6}$/);
  });
});
