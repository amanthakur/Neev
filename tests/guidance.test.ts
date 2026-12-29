import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pages } from "../docs-site/lib/content.ts";
import { CHOICES, LISTED, guidance } from "../docs-site/lib/guidance.ts";

const slugs = pages.map((p) => p.slug);
const exported = [readFileSync("src/index.ts", "utf8"), readFileSync("src/ai/index.ts", "utf8")]
  .flatMap((s) => [...s.matchAll(/export \{([^}]*)\}/g)])
  .flatMap((m) => m[1].split(","))
  .map((s) => s.trim())
  .filter((s) => /^[A-Z][a-z]/.test(s) && !s.startsWith("type "));

describe("component pages", () => {
  it("all say when to use the component, when not to, its states, keys and accessibility", () => {
    expect(slugs.filter((s) => !guidance[s])).toEqual([]);
    expect(Object.keys(guidance).filter((s) => !slugs.includes(s))).toEqual([]);
    expect(pages.filter((p) => !p.accessibility && !guidance[p.slug]?.access).map((p) => p.slug)).toEqual([]);
  });
  it("only name components that exist in the maturity list and the choice tables", () => {
    expect(LISTED.filter((s) => !slugs.includes(s))).toEqual([]);
    expect(CHOICES.flatMap((c) => c.rows.map((r) => r[0])).filter((s) => !slugs.includes(s))).toEqual([]);
  });
  it("have a demo each, and cover every exported component", () => {
    expect(slugs.filter((s) => !existsSync(`docs-site/demos/${s}.tsx`))).toEqual([]);
    const documented = new Set(pages.flatMap((p) => p.imports));
    // Small parts that only appear inside other components, or have a foundations page.
    const parts = ["Icon", "TickerMark", "StepMark"];
    expect([...new Set(exported)].filter((x) => !documented.has(x) && !parts.includes(x) && !/^Label/.test(x))).toEqual([]);
  });
});
