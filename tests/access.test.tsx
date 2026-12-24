import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AgentProgress, LineChart, Markdown, SectionHeader, SkipLink } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("page structure", () => {
  it("SkipLink points to the content", async () => {
    const { container } = render(
      <>
        <SkipLink />
        <main id="content" tabIndex={-1}>
          <h1>Orders</h1>
        </main>
      </>,
    );
    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveAttribute("href", "#content");
    expect(await axeViolations(container)).toEqual([]);
  });

  it("Markdown headings start at headingLevel and keep their steps", () => {
    render(<Markdown headingLevel={2}>{"### Plan\n\nText\n\n#### Step"}</Markdown>);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Plan");
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Step");
  });

  it("AgentProgress takes a heading level", () => {
    render(<AgentProgress headingLevel={2} title="Restock check" steps={[{ id: "a", label: "Look", status: "done" }]} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Restock check");
  });

  it("SectionHeader can name its section", () => {
    render(
      <section aria-labelledby="members">
        <SectionHeader title="Members" titleId="members" />
      </section>,
    );
    expect(screen.getByRole("region", { name: "Members" })).toBeInTheDocument();
  });

  it("a chart's hidden table sits in a hidden box, so it can't widen the page", () => {
    render(<LineChart title="Sales" data={[{ day: "Mon", sales: 2 }]} x="day" series={[{ key: "sales", label: "Sales" }]} />);
    expect(screen.getByRole("table").parentElement).toHaveClass("nv-sr-only");
  });
});
