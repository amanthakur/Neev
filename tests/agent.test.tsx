import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AgentProgress, AgentTaskList, ThinkingTrace, ToolCall, formatDuration } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("ThinkingTrace", () => {
  it("opens while streaming, says the current step and folds when done", async () => {
    const steps = [
      { id: "1", title: "Reading the December numbers", status: "done" as const, detail: "1,204 orders" },
      { id: "2", title: "Comparing with November", status: "running" as const },
    ];
    const { container, rerender } = render(<ThinkingTrace steps={steps} streaming />);
    expect(screen.getByRole("button", { name: /Thinking/ })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Comparing with November");
    expect(await axeViolations(container)).toEqual([]);
    rerender(<ThinkingTrace steps={steps.map((s) => ({ ...s, status: "done" as const }))} durationMs={14_000} />);
    const head = screen.getByRole("button", { name: "Thought for 14s, in 2 steps" });
    expect(head).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(head);
    expect(screen.getByText("1,204 orders")).toBeInTheDocument();
  });
  it("formats durations", () => {
    expect(formatDuration(48)).toBe("48s");
    expect(formatDuration(125)).toBe("2m 05s");
  });
});

describe("AgentProgress", () => {
  it("counts steps, marks the current one and stops", async () => {
    const stop = vi.fn();
    const { container } = render(
      <AgentProgress
        title="Preparing the December report"
        onStop={stop}
        steps={[
          { id: "a", label: "Collect orders", status: "done", detail: "1,204 orders" },
          { id: "b", label: "Work out refunds", status: "running" },
          { id: "c", label: "Write the summary", status: "pending" },
        ]}
      />,
    );
    const region = screen.getByRole("region", { name: "Preparing the December report" });
    expect(region).toHaveTextContent("Working, 1 of 3 steps");
    expect(within(region).getByText(/Work out refunds/).closest("li")).toHaveAttribute("aria-current", "step");
    await userEvent.click(within(region).getByRole("button", { name: "Stop" }));
    expect(stop).toHaveBeenCalled();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("AgentTaskList", () => {
  it("shows progress and announces the task in hand", async () => {
    const { container } = render(
      <AgentTaskList
        tasks={[
          { id: "1", label: "Find low-stock items", status: "done" },
          { id: "2", label: "Draft reorder emails", status: "doing", owner: "Writer" },
          { id: "3", label: "Ask Meera to approve", status: "todo" },
        ]}
      />,
    );
    expect(screen.getByRole("button", { name: /Tasks 1 of 3 done/ })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Working on: Draft reorder emails");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("ToolCall", () => {
  it("folds the input and output", async () => {
    const { container } = render(<ToolCall name="Search orders" status="done" durationMs={1240} input={{ city: "Pune" }} output={{ count: 14 }} />);
    const head = screen.getByRole("button", { name: /Used Search orders 1.2s/ });
    await userEvent.click(head);
    expect(container.querySelector("pre")).toHaveTextContent('"city": "Pune"');
    expect(await axeViolations(container)).toEqual([]);
  });
  it("says what failed", async () => {
    render(<ToolCall name="Send email" status="error" error="The mail server refused the address." defaultOpen />);
    expect(screen.getByRole("button", { name: /Couldn’t use Send email/ })).toBeInTheDocument();
    expect(screen.getByText("The mail server refused the address.")).toBeInTheDocument();
  });
});
