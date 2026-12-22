import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { AgentThinking, ChangeReview, diffWords, DocumentCanvas, NeedsYou, RunHistory, VoiceOrb, WorkIndicator, WorkMark, WritingInPlace } from "../src";
import { axeViolations } from "./a11y";

describe("diffWords", () => {
  it("joins neighbours and puts removals first", () => {
    expect(diffWords("Please send the order today", "Please post the order this week")).toEqual([
      { type: "same", text: "Please " },
      { type: "remove", text: "send " },
      { type: "add", text: "post " },
      { type: "same", text: "the order " },
      { type: "remove", text: "today" },
      { type: "add", text: "this week" },
    ]);
  });
  it("handles empty text and no change", () => {
    expect(diffWords("", "New")).toEqual([{ type: "add", text: "New" }]);
    expect(diffWords("Same words", "Same words")).toEqual([{ type: "same", text: "Same words" }]);
  });
});

describe("workspace parts", () => {
  it("writes in place, says so, and can be stopped", async () => {
    const stop = vi.fn();
    const { container, rerender } = render(<WritingInPlace text="Printed by hand" writing label="Writing the description" onStop={stop} />);
    expect(screen.getByRole("status")).toHaveTextContent("Writing the description");
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(stop).toHaveBeenCalled();
    rerender(<WritingInPlace text="Printed by hand" writing={false} />);
    expect(container.firstChild).not.toHaveAttribute("aria-busy");
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("reviews a change and lets people change their mind", async () => {
    const keep = vi.fn();
    const undo = vi.fn();
    const { container, rerender } = render(<ChangeReview before="Please process the order." after="Please send the order." onKeep={keep} onUndo={undo} by="Neev" />);
    expect(container.querySelector("ins")).toHaveTextContent("send");
    expect(container.querySelector("del")).toHaveTextContent("process");
    await userEvent.click(screen.getByRole("button", { name: "Keep" }));
    expect(keep).toHaveBeenCalled();
    rerender(<ChangeReview before="a b" after="a c" state="undone" onKeep={keep} onUndo={undo} />);
    expect(screen.getByText("a b")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Use it again" })).toBeInTheDocument();
    rerender(<ChangeReview before="a b" after="a c" state="kept" onKeep={keep} onUndo={undo} />);
    expect(screen.getByText("a c")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Keep" })).toBeNull();
  });
  it("passes axe together", async () => {
    const { container } = render(
      <main>
        <DocumentCanvas title="January restock plan" meta="Version 3" working="Rewriting the note" onClose={() => {}}>
          <h2>January restock plan</h2>
        </DocumentCanvas>
        <RunHistory events={[{ id: "1", title: "Counted stock", status: "done", time: "02:10" }, { id: "2", title: "Reorder", status: "waiting" }]}>Approve?</RunHistory>
        <NeedsYou items={[{ id: "1", title: "Approve the reorder", detail: "₹1,84,600", href: "#x" }]} />
        <WorkIndicator progress={0.5}>Reading 3 contracts</WorkIndicator>
        <VoiceOrb state="speaking" name="Neev" />
      </main>,
    );
    expect(await axeViolations(container)).toEqual([]);
    expect(screen.getByRole("link", { name: /Approve the reorder/ })).toBeInTheDocument();
    expect(screen.getByText(", waiting for you")).toBeInTheDocument();
  });
  it("fills the arch when progress is known", () => {
    const { container } = render(<WorkMark progress={0.5} />);
    expect(container.querySelector<SVGPathElement>(".nv-work-mark__line")?.style.getPropertyValue("--p")).toBe("50");
  });
  it("says when nothing is waiting", () => {
    render(<NeedsYou items={[]} />);
    expect(screen.getByText("Nothing is waiting for you.")).toBeInTheDocument();
  });
  it("still takes the old AgentThinking props", () => {
    render(<AgentThinking variant="sparkles" shimmer label="Writing" showTimer={false} />);
    expect(screen.getByRole("status")).toHaveTextContent("Writing");
  });
});

it("keeps gradients, glows and shimmer out of the AI styles", () => {
  const files = readdirSync("src/styles").filter((f) => /^(ai|agent|chat|crew|voice|work|workspace)\.css$/.test(f));
  for (const f of files) expect(readFileSync(`src/styles/${f}`, "utf8"), f).not.toMatch(/(conic|linear|radial)-gradient|shimmer|blur\(/);
});
