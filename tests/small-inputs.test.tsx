import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BadgeGroup, CodeInput, ContextMenu, Rating } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("CodeInput", () => {
  it("moves on as you type, goes back with Backspace, and fills from a paste", async () => {
    const done = vi.fn();
    const change = vi.fn();
    const { container } = render(<CodeInput label="Verification code" length={4} onChange={change} onComplete={done} />);
    const boxes = screen.getAllByRole("textbox");
    expect(boxes).toHaveLength(4);
    expect(screen.getByRole("group", { name: "Verification code" })).toBeInTheDocument();
    boxes[0].focus();
    await userEvent.keyboard("4a7");
    expect(change).toHaveBeenLastCalledWith("47");
    expect(boxes[2]).toHaveFocus();
    await userEvent.keyboard("{Backspace}");
    expect(boxes[1]).toHaveFocus();
    expect(change).toHaveBeenLastCalledWith("4");
    fireEvent.change(boxes[0], { target: { value: "9183" } });
    expect(done).toHaveBeenCalledWith("9183");
    expect(boxes[3]).toHaveValue("3");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Rating", () => {
  it("reads as a score, or works as a radio group", async () => {
    const change = vi.fn();
    const { container } = render(
      <>
        <Rating label="Average rating" value={4.5} readOnly />
        <Rating label="Rate this quilt" onChange={change} />
      </>,
    );
    expect(screen.getByRole("img", { name: "Average rating: 4.5 out of 5" })).toBeInTheDocument();
    const group = screen.getByRole("radiogroup", { name: "Rate this quilt" });
    await userEvent.click(within(group).getByRole("radio", { name: "4 stars" }));
    expect(change).toHaveBeenCalledWith(4);
    expect(within(group).getByRole("radio", { name: "4 stars" })).toBeChecked();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("ContextMenu", () => {
  it("opens with Shift+F10, moves with arrows, runs an item and returns focus", async () => {
    const dup = vi.fn();
    render(
      <ContextMenu label="Order actions" items={[{ label: "Duplicate", icon: "copy", onSelect: dup }, "separator", { label: "Delete", icon: "trash", danger: true, onSelect: () => {} }]}>
        <button>Order #1042</button>
      </ContextMenu>,
    );
    const row = screen.getByRole("button", { name: "Order #1042" });
    row.focus();
    await userEvent.keyboard("{Shift>}{F10}{/Shift}");
    const menu = screen.getByRole("menu", { name: "Order actions" });
    expect(within(menu).getByRole("menuitem", { name: "Duplicate" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(within(menu).getByRole("menuitem", { name: "Delete" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(dup).toHaveBeenCalled();
    expect(row).toHaveFocus();
  });
  it("opens where people right-click", () => {
    render(
      <ContextMenu label="Row" items={[{ label: "Open", onSelect: () => {} }]}>
        <div tabIndex={0}>Row</div>
      </ContextMenu>,
    );
    fireEvent.contextMenu(screen.getByText("Row"), { clientX: 40, clientY: 60 });
    expect(screen.getByRole("menuitem", { name: "Open" })).toBeInTheDocument();
  });
});

describe("BadgeGroup", () => {
  it("is a link with its badge and message", async () => {
    const { container } = render(<BadgeGroup badge="New" href="/docs/command-menu/">Search everything with ⌘K</BadgeGroup>);
    expect(screen.getByRole("link", { name: "New Search everything with ⌘K" })).toHaveAttribute("href", "/docs/command-menu/");
    expect(await axeViolations(container)).toEqual([]);
  });
});
