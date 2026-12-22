import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BlockPrint, Card, ChatComposer, EmptyState, StatCard } from "../src";
import { axeViolations } from "./a11y";
import { shared } from "../scripts/tokens.mjs";

describe("BlockPrint", () => {
  it("draws one tile per cell and stays out of the accessibility tree", () => {
    const { container } = render(<BlockPrint columns={5} rows={3} />);
    const svg = container.querySelector("svg")!;
    expect(svg.querySelectorAll("rect")).toHaveLength(15);
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("viewBox", "0 0 500 300");
  });
  it("uses accent tints in the quiet tone and one motif when asked", () => {
    const { container } = render(<BlockPrint tone="quiet" motif="arch" columns={2} rows={1} />);
    const shapes = [...container.querySelectorAll("path:first-child")].map((p) => p.getAttribute("d"));
    expect(new Set(shapes).size).toBe(1);
    expect(container.innerHTML).not.toMatch(/--nv-print-[1-6]\b/);
  });
});

describe("highlight", () => {
  it("puts the dark tokens on the card, so what is inside reads on the deep ground", async () => {
    const { container } = render(
      <main>
        <StatCard highlight label="Revenue" value="₹4,82,300" change={-4} trend={[1, 2, 3]} />
        <Card highlight data-testid="card">Plan</Card>
        <Card data-testid="plain">Plan</Card>
      </main>,
    );
    expect(container.querySelector(".nv-stat")).toHaveAttribute("data-theme", "dark");
    expect(screen.getByTestId("card")).toHaveClass("nv-highlight");
    expect(screen.getByTestId("plain")).not.toHaveAttribute("data-theme");
    expect(await axeViolations(container)).toEqual([]);
  });
  it("keeps its text at 4.5:1 even where the print is strongest", () => {
    const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const lum = (c: number[]) => {
      const [r, g, b] = c.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ground = rgb(shared["feature-to"]).map((v) => v + (255 - v) * 0.17); // the print is white at 17%
    for (const ink of ["feature-ink", "feature-ink-2"]) expect((lum(rgb(shared[ink])) + 0.05) / (lum(ground) + 0.05)).toBeGreaterThanOrEqual(4.5);
  });
});

it("EmptyState shows the print instead of its icon", () => {
  const { container } = render(<EmptyState print icon="box" title="No products yet" />);
  expect(container.querySelector(".nv-print")).toBeInTheDocument();
  expect(container.querySelector(".nv-empty__icon")).toBeNull();
});

it("ChatComposer leaves focus alone on first show, and takes it when a new draft arrives", () => {
  const { rerender } = render(<ChatComposer onSend={() => {}} />);
  expect(document.body).toHaveFocus();
  rerender(<ChatComposer onSend={() => {}} draft="How did December go?" draftKey={1} />);
  expect(screen.getByRole("textbox")).toHaveFocus();
  expect(screen.getByRole("textbox")).toHaveValue("How did December go?");
});
