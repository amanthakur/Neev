import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { RadialBarChart, SankeyChart, StageBars } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("SankeyChart", () => {
  it("lists every flow in a table", async () => {
    const { container } = render(
      <SankeyChart
        title="Where visitors went"
        nodes={[{ id: "v", label: "Visits" }, { id: "c", label: "Cart" }, { id: "l", label: "Left" }, { id: "o", label: "Ordered" }]}
        links={[{ source: "v", target: "c", value: 400 }, { source: "v", target: "l", value: 600 }, { source: "c", target: "o", value: 150 }]}
      />,
    );
    expect(screen.getByRole("figure", { name: "Where visitors went" })).toBeInTheDocument();
    const rows = within(screen.getByRole("table")).getAllByRole("row");
    expect(rows).toHaveLength(4);
    expect(rows[3]).toHaveTextContent("CartOrdered150");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("RadialBarChart and StageBars", () => {
  it("give every value and share in text", async () => {
    const { container } = render(
      <>
        <RadialBarChart title="Budget used" max={100} centreLabel="of 100" data={[{ label: "Ads", value: 45 }, { label: "Samples", value: 27 }]} />
        <StageBars title="Pipeline" unit="deals" stages={[{ label: "Lead", value: 30 }, { label: "Won", value: 10 }]} />
      </>,
    );
    expect(screen.getByRole("figure", { name: "Budget used" })).toHaveTextContent("Ads45 45%");
    expect(screen.getByRole("figure", { name: "Budget used" })).toHaveTextContent("72of 100");
    expect(screen.getByRole("figure", { name: "Pipeline" })).toHaveTextContent("40 deals");
    expect(screen.getByRole("figure", { name: "Pipeline" })).toHaveTextContent("Won1025%");
    expect(await axeViolations(container)).toEqual([]);
  });
});
