import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { AgentAvatar, AgentAvatarGroup, AgentCreator, AgentLimitsCard, AgentProgress, AgentThinking, formatTokens, useStepRunner, type AgentProfile } from "../src/index.ts";
import { axeViolations } from "./a11y";

const PROFILE: AgentProfile = { name: "Tara", label: "Cloud engineer", description: "Servers and deploys.", shape: "pebble", expression: "calm", color: "indigo", language: "auto", voice: "system", speed: 1, notify: true };

describe("AgentAvatar", () => {
  it("is named, says when it is thinking, and groups", async () => {
    const { container } = render(
      <>
        <AgentAvatar name="Tara" state="thinking" />
        <AgentAvatarGroup agents={[{ name: "Tara" }, { name: "Ravi", shape: "petal", color: "rose" }, { name: "Asha" }]} max={2} />
      </>,
    );
    expect(screen.getByRole("img", { name: "Tara, thinking" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Tara, Ravi, Asha" })).toHaveTextContent("+1");
    expect(await axeViolations(container)).toEqual([]);
  });
});

function Creator() {
  const [a, setA] = useState(PROFILE);
  return <AgentCreator agent={a} onChange={setA} onClose={() => {}} />;
}

describe("AgentCreator", () => {
  it("edits the profile and picks a shape by radio", async () => {
    const { container } = render(<Creator />);
    await userEvent.clear(screen.getByRole("textbox", { name: "Name" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "Ira");
    expect(screen.getByRole("img", { name: "Ira" })).toBeInTheDocument();
    const shapes = screen.getByRole("group", { name: "Shape" });
    await userEvent.click(within(shapes).getByRole("radio", { name: "petal" }));
    expect(within(shapes).getByRole("radio", { name: "petal" })).toBeChecked();
    await userEvent.click(screen.getByRole("button", { name: "1.5×" }));
    expect(screen.getByRole("button", { name: "1.5×" })).toHaveAttribute("aria-pressed", "true");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("AgentLimitsCard", () => {
  it("opens a breakdown, leaves deferred tools out and shows plan limits", async () => {
    const change = vi.fn();
    const { container } = render(
      <AgentLimitsCard
        onExpandedChange={change}
        plan="Team"
        planHref="/billing"
        context={{ max: 1_000_000, segments: [{ label: "Messages", tokens: 520_000 }, { label: "Tools", tokens: 96_000 }, { label: "Connectors (deferred)", tokens: 69_900, deferred: true }], groups: [{ label: "Connectors", items: [{ label: "Browser", tokens: 54_200 }] }] }}
        limits={[{ label: "5-hour limit", used: 0.38, resets: "in 2 hr 46 min" }]}
      />,
    );
    const head = screen.getByRole("button", { name: /Context window/ });
    expect(head).toHaveTextContent("616k of 1M (62%)");
    await userEvent.click(head);
    expect(change).toHaveBeenCalledWith(true);
    expect(screen.getByText("Free space").closest("li")).toHaveTextContent("384k38.4%");
    await userEvent.click(screen.getByRole("button", { name: /Connectors 1/ }));
    expect(screen.getByText("Browser")).toBeVisible();
    expect(screen.getByRole("progressbar", { name: "5-hour limit: 38% used" })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
  it("formats tokens", () => {
    expect(formatTokens(820_000)).toBe("820k");
    expect(formatTokens(1_000_000)).toBe("1M");
    expect(formatTokens(69_900)).toBe("69.9k");
  });
});

describe("AgentThinking", () => {
  it("is one status message", () => {
    render(<AgentThinking label="Searching the docs" variant="loop" />);
    expect(screen.getByRole("status")).toHaveTextContent("Searching the docs");
  });
});

function Runner({ done }: { done: () => void }) {
  const run = useStepRunner(["Read files", "Write tokens", "Build"], { stepDuration: 1000, completionDelay: 500, onFinished: done });
  return <AgentProgress title="Theme update" steps={run.steps} collapsible />;
}

describe("useStepRunner with AgentProgress", () => {
  afterEach(() => {
    vi.useRealTimers();
  });
  it("plays the steps, counts down and finishes", async () => {
    vi.useFakeTimers();
    const done = vi.fn();
    render(<Runner done={done} />);
    expect(screen.getByRole("region", { name: "Theme update" })).toHaveTextContent("3 steps left");
    await act(async () => {
      vi.advanceTimersByTime(1100);
    });
    expect(screen.getByRole("region", { name: "Theme update" })).toHaveTextContent("2 steps left");
    await act(async () => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole("region", { name: "Theme update" })).toHaveTextContent("Done, 3 of 3 steps");
    expect(done).not.toHaveBeenCalled();
    await act(async () => {
      vi.advanceTimersByTime(600);
    });
    expect(done).toHaveBeenCalled();
  });
  it("folds the steps away", async () => {
    render(<AgentProgress title="Job" collapsible steps={[{ id: "1", label: "One", status: "running", progress: 0.4 }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Hide steps" }));
    expect(screen.getByRole("list", { hidden: true })).not.toBeVisible();
    expect(screen.getByRole("region", { name: "Job" })).toHaveTextContent("Now: One");
  });
});
