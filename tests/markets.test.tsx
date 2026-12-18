import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MarketSummary, StockCompareCard, Watchlist } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("market cards", () => {
  it("compare by % change, list a watchlist and sum up the market in text", async () => {
    const pick = vi.fn();
    const { container } = render(
      <>
        <StockCompareCard period="this year" series={[{ symbol: "AAA", name: "Alpha", values: [100, 112] }, { symbol: "BBB", name: "Beta", values: [50, 48] }]} />
        <Watchlist onSelect={pick} items={[{ symbol: "AAA", name: "Alpha", price: 112, change: 1.2, spark: [1, 2, 3] }, { symbol: "BBB", name: "Beta", price: 48, change: -0.5 }]} />
        <MarketSummary title="Thursday" indices={[{ name: "Index One", value: 6012.4, change: 0.42 }]} movers={[{ symbol: "AAA", name: "Alpha", change: 4.1 }]} />
      </>,
    );
    expect(screen.getByRole("article", { name: "Alpha and Beta, this year" })).toHaveTextContent("Alpha did best, +12.00%.");
    expect(screen.getByRole("article", { name: "Watchlist" })).toHaveTextContent("1 up, 1 down today");
    await userEvent.click(screen.getByRole("button", { name: /BBB/ }));
    expect(pick).toHaveBeenCalledWith("BBB");
    expect(screen.getByRole("article", { name: "Thursday" })).toHaveTextContent("Index One6,012.4+0.42%");
    expect(await axeViolations(container)).toEqual([]);
  });
});
