import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { AreaChart, BarList, ComboChart, FunnelChart, Heatmap, RadarChart, ScatterChart } from "../src/index.ts";
import { axeViolations } from "./a11y";

const months = [
  { month: "Oct", web: 120, shop: 40, target: 150 },
  { month: "Nov", web: 150, shop: 55, target: 170 },
  { month: "Dec", web: 210, shop: 80, target: 190 },
];

describe("new charts", () => {
  it("frame charts keep a caption and a data table", async () => {
    const { container } = render(
      <>
        <AreaChart title="Sales by channel" data={months} x="month" series={[{ key: "web", label: "Website" }, { key: "shop", label: "Studio store" }]} />
        <ComboChart title="Orders against target" data={months} x="month" lines={["target"]} series={[{ key: "web", label: "Orders" }, { key: "target", label: "Target", dashed: true }]} />
        <RadarChart title="Supplier scores" data={[{ k: "Price", a: 4 }, { k: "Speed", a: 3 }, { k: "Quality", a: 5 }]} x="k" series={[{ key: "a", label: "Bagru Prints" }]} max={5} />
        <ScatterChart title="Price and units" data={[{ price: 900, units: 40, ch: "Web" }, { price: 2400, units: 12, ch: "Shop" }]} x="price" y="units" xLabel="Price" yLabel="Units" group="ch" />
      </>,
    );
    expect(screen.getByRole("figure", { name: "Sales by channel" })).toBeInTheDocument();
    const table = screen.getByRole("table", { name: "Orders against target" });
    expect(within(table).getByRole("columnheader", { name: "Target" })).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Price and units" })).toHaveTextContent("Price 900, Web");
    expect(await axeViolations(container)).toEqual([]);
  });
  it("bar list, funnel and heatmap read as text", async () => {
    const { container } = render(
      <>
        <BarList title="Top cities" valueLabel="Orders" showShare items={[{ label: "Pune", value: 30 }, { label: "Mumbai", value: 70 }]} />
        <FunnelChart title="Checkout" stages={[{ label: "Visits", value: 1000 }, { label: "Carts", value: 200 }, { label: "Orders", value: 120 }]} />
        <Heatmap title="Orders per day" unit="orders" locale="en-GB" days={[{ date: "2026-12-01", value: 2 }, { date: "2026-12-03", value: 9 }]} />
      </>,
    );
    const list = screen.getByRole("figure", { name: "Top cities" });
    expect(within(list).getAllByRole("listitem")[0]).toHaveTextContent("MumbaiOrders: 70, 70%");
    expect(screen.getByRole("figure", { name: "Checkout" })).toHaveTextContent("60.0% of the step before");
    expect(screen.getByRole("img", { name: "Thu 3 Dec: 9 orders" })).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: "Orders per day" })).toHaveTextContent("11 orders in total. Busiest: Thu 3 Dec, with 9.");
    expect(await axeViolations(container)).toEqual([]);
  });
});
