import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { Button, ButtonGroup, Input, Select } from "../src/index.ts";

const tokens = readFileSync("dist/tokens.css", "utf8");

describe("control sizes", () => {
  it("has five heights, 24 to 52px, and at least 44px on touch", () => {
    for (const [name, value] of [["xs", "1.5rem"], ["sm", "1.875rem"], ["lg", "2.75rem"], ["xl", "3.25rem"]]) {
      expect(tokens).toContain(`--nv-control-h-${name}: ${value};`);
    }
    expect(tokens).toContain("--nv-control-h: 2.25rem;");
    expect(tokens).toMatch(/pointer: coarse[\s\S]*--nv-control-h-sm: 2\.75rem/);
  });
  it("lets a group size its buttons, and a button's own size win", () => {
    render(
      <ButtonGroup label="Range" size="sm">
        <Button>Day</Button>
        <Button size="lg">Week</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole("group", { name: "Range" })).toHaveAttribute("data-size", "sm");
    expect(screen.getByRole("button", { name: "Day" })).not.toHaveAttribute("data-size");
    expect(screen.getByRole("button", { name: "Week" })).toHaveAttribute("data-size", "lg");
  });
  it("sizes fields and selects the same way", () => {
    render(
      <>
        <Input aria-label="Plain" size="xs" />
        <Input aria-label="With icon" icon="search" size="xl" />
        <Select aria-label="Status" size="sm">
          <option>Paid</option>
        </Select>
      </>,
    );
    expect(screen.getByRole("textbox", { name: "Plain" })).toHaveAttribute("data-size", "xs");
    expect(screen.getByRole("textbox", { name: "With icon" }).parentElement).toHaveAttribute("data-size", "xl");
    expect(screen.getByRole("combobox", { name: "Status" }).parentElement).toHaveAttribute("data-size", "sm");
  });
});
