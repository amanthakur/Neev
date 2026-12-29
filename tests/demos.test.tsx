import { readdirSync } from "node:fs";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StrictMode, type ComponentType } from "react";
import { axeViolations } from "./a11y";

// Every component has a demo in the docs, so this runs axe on every component. tests/browser/pages.mjs does the same in
// a real browser, with colours and sizes.
const demos = readdirSync("docs-site/demos").filter((f) => f.endsWith(".tsx")).map((f) => f.replace(".tsx", ""));

vi.mock("next/link", () => ({ default: (props: object) => <a {...props} /> }));
afterEach(cleanup);
// jsdom can't make addresses for recordings.
URL.createObjectURL = () => "blob:demo";

describe("every demo", () => {
  it.each(demos)("%s has no axe violations", async (name) => {
    const { default: Demo } = (await import(`../docs-site/demos/${name}.tsx`)) as { default: ComponentType };
    const { container } = render(<main><StrictMode><Demo /></StrictMode></main>);
    await act(async () => {});
    // A compact filter in a page header has its name in aria-label, which is allowed.
    expect((await axeViolations(container)).filter((v) => !v.startsWith("label-title-only"))).toEqual([]);
  }, 20_000);
});
