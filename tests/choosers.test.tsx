import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SegmentedControl, SelectPanel, TokenInput } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("SegmentedControl", () => {
  it("presses one option at a time", async () => {
    const change = vi.fn();
    const { container } = render(
      <SegmentedControl label="View" onValueChange={change} options={[{ value: "list", label: "List", icon: "list" }, { value: "board", label: "Board", icon: "grid" }]} iconOnly />,
    );
    const group = screen.getByRole("group", { name: "View" });
    expect(within(group).getByRole("button", { name: "List" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(within(group).getByRole("button", { name: "Board" }));
    expect(change).toHaveBeenCalledWith("board");
    expect(within(group).getByRole("button", { name: "Board" })).toHaveAttribute("aria-pressed", "true");
    expect(await axeViolations(container)).toEqual([]);
  });
});

function Panel({ onApply }: { onApply: (ids: string[]) => void }) {
  const [sel, setSel] = useState<string[]>(["bug"]);
  return (
    <SelectPanel
      title="Labels"
      selected={sel}
      onSelectedChange={(ids) => {
        setSel(ids);
        onApply(ids);
      }}
      items={[
        { id: "bug", label: "Bug" },
        { id: "docs", label: "Docs" },
        { id: "design", label: "Design" },
      ]}
    />
  );
}

describe("SelectPanel", () => {
  it("filters, keeps a draft and applies it", async () => {
    const apply = vi.fn();
    render(<Panel onApply={apply} />);
    await userEvent.click(screen.getByRole("button", { name: /Labels/ }));
    const dialog = screen.getByRole("dialog", { name: "Labels" });
    const search = within(dialog).getByRole("searchbox", { name: "Filter labels" });
    expect(search).toHaveFocus();
    await userEvent.type(search, "d");
    expect(within(dialog).queryByRole("option", { name: "Bug" })).toBeNull();
    await userEvent.keyboard("{ArrowDown}");
    expect(within(dialog).getByRole("option", { name: "Docs" })).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(apply).not.toHaveBeenCalled();
    await userEvent.click(within(dialog).getByRole("button", { name: "Apply" }));
    expect(apply).toHaveBeenCalledWith(["bug", "docs"]);
    expect(screen.getByRole("button", { name: /Labels/ })).toHaveFocus();
  });
  it("throws away the draft on Cancel", async () => {
    const apply = vi.fn();
    render(<Panel onApply={apply} />);
    await userEvent.click(screen.getByRole("button", { name: /Labels/ }));
    await userEvent.click(screen.getByRole("option", { name: "Design" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(apply).not.toHaveBeenCalled();
  });
});

function Tokens() {
  const [tokens, setTokens] = useState([{ id: "a", label: "meera@neev.in" }]);
  return (
    <>
      <label htmlFor="to">To</label>
      <TokenInput
        id="to"
        tokens={tokens}
        onAdd={(t) => (t.includes("@") ? setTokens((x) => [...x, { id: t, label: t }]) : false)}
        onRemove={(id) => setTokens((x) => x.filter((y) => y.id !== id))}
      />
    </>
  );
}

describe("TokenInput", () => {
  it("adds on Enter or comma, refuses bad text and removes with Backspace", async () => {
    const { container } = render(<Tokens />);
    const field = screen.getByRole("textbox", { name: "To" });
    await userEvent.type(field, "kabir@neev.in,");
    expect(screen.getByRole("button", { name: "Remove kabir@neev.in" })).toBeInTheDocument();
    await userEvent.type(field, "nope{Enter}");
    expect(field).toHaveValue("nope");
    await userEvent.clear(field);
    await userEvent.keyboard("{Backspace}");
    expect(screen.queryByRole("button", { name: "Remove kabir@neev.in" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Remove meera@neev.in" }));
    expect(screen.queryByRole("list", { name: "Added" })).toBeNull();
    expect(await axeViolations(container)).toEqual([]);
  });
});
