import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ActionList, Button, Icon, iconNames, UnderlineNav } from "../src/index.ts";
import * as set from "../src/icons/index.ts";

const { iconGroups, ...exported } = set;
const glyphs = Object.values(exported);
const camel = (s: string) => s.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());

describe("neev/icons", () => {
  it("has 400 icons, each exported under its own name and none twice", () => {
    expect(glyphs).toHaveLength(400);
    for (const [key, icon] of Object.entries(exported)) expect(key).toBe(camel(icon.name));
    expect(new Set([...glyphs.map((g) => g.name), ...iconNames]).size).toBe(400 + iconNames.length);
    expect(new Set(glyphs.map((g) => g.svg)).size).toBe(400);
  });

  it("puts every icon in one group", () => {
    const names = iconGroups.flatMap((g) => g.icons.map((i) => (typeof i === "string" ? i : i.name)));
    expect(new Set(names).size).toBe(names.length);
    expect(names).toHaveLength(400 + iconNames.length);
  });

  it("draws well-formed shapes that take the text's colour and the shared line", () => {
    for (const { name, svg } of glyphs) {
      const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${svg}</svg>`, "image/svg+xml");
      expect(doc.querySelector("parsererror"), name).toBeNull();
      expect(svg, name).not.toMatch(/#[0-9a-f]{3}|stroke-width|NaN|style=/i);
    }
  });
});

describe("Icon", () => {
  it("draws an imported icon, hidden unless it has a label", () => {
    const { container, rerender } = render(<Icon name={set.rocket} />);
    expect(container.querySelector("svg")).toHaveAttribute("data-icon", "rocket");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("path")).not.toBeNull();
    rerender(<Icon name={set.rocket} label="Launch" />);
    expect(screen.getByRole("img", { name: "Launch" })).toBeInTheDocument();
  });

  it("works in every icon prop", () => {
    const { container } = render(
      <>
        <Button icon={set.truck}>Track</Button>
        <ActionList label="Orders" items={[{ id: "a", label: "Pack", leading: set.archive }]} />
        <UnderlineNav label="Shop" items={[{ label: "Store", href: "#", icon: set.store, current: true }]} />
      </>,
    );
    for (const n of ["truck", "archive", "store"]) expect(container.querySelector(`[data-icon="${n}"]`), n).not.toBeNull();
  });
});
