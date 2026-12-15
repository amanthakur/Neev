import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ActionBar, ActionList, NavList } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("ActionList", () => {
  it("is a list of buttons and links when nothing is selectable", async () => {
    const open = vi.fn();
    const { container } = render(
      <ActionList
        label="Order actions"
        items={[
          { id: "open", label: "Open order", leading: "eye", onSelect: open },
          { title: "Danger", items: [{ id: "del", label: "Delete order", leading: "trash", danger: true, onSelect: () => {} }] },
          { id: "help", label: "Help", href: "/help" },
        ]}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Open order" }));
    expect(open).toHaveBeenCalled();
    expect(screen.getByRole("list", { name: "Danger" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Help" })).toHaveAttribute("href", "/help");
    expect(await axeViolations(container)).toEqual([]);
  });
  it("works as a listbox for picking several", async () => {
    const change = vi.fn();
    const { container } = render(
      <ActionList
        label="Labels"
        selectionMode="multiple"
        defaultSelected={["bug"]}
        onSelectedChange={change}
        items={[
          { id: "bug", label: "Bug" },
          { id: "docs", label: "Docs", description: "Writing and guides" },
          { id: "old", label: "Old", disabled: true },
        ]}
      />,
    );
    const box = screen.getByRole("listbox", { name: "Labels" });
    expect(box).toHaveAttribute("aria-multiselectable", "true");
    const bug = within(box).getByRole("option", { name: "Bug" });
    expect(bug).toHaveAttribute("aria-selected", "true");
    bug.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(within(box).getByRole("option", { name: /Docs/ })).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(change).toHaveBeenLastCalledWith(["bug", "docs"]);
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("ActionBar", () => {
  it("is a toolbar of named buttons that arrow keys move through", async () => {
    const bold = vi.fn();
    const { container } = render(
      <ActionBar
        label="Formatting"
        items={[
          { id: "b", label: "Bold", icon: "zap", pressed: true, onSelect: bold },
          { id: "i", label: "Italic", icon: "pen", pressed: false, onSelect: () => {} },
          { id: "d", divider: true },
          { id: "l", label: "Link", icon: "link", onSelect: () => {} },
        ]}
      />,
    );
    const bar = screen.getByRole("toolbar", { name: "Formatting" });
    const b = within(bar).getByRole("button", { name: "Bold" });
    expect(b).toHaveAttribute("aria-pressed", "true");
    expect(b).toHaveAttribute("tabindex", "0");
    b.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(within(bar).getByRole("button", { name: "Italic" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(within(bar).getByRole("button", { name: "Link" })).toHaveFocus();
    await userEvent.click(b);
    expect(bold).toHaveBeenCalled();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("NavList", () => {
  it("marks the current page and opens its section", async () => {
    const { container } = render(
      <NavList
        label="Settings"
        items={[
          { label: "General", href: "#general" },
          {
            title: "Access",
            items: [{ label: "Team", icon: "users", children: [{ label: "Members", href: "#members", current: true }, { label: "Roles", href: "#roles" }] }],
          },
        ]}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Settings" });
    expect(within(nav).getByRole("link", { name: "Members" })).toHaveAttribute("aria-current", "page");
    const team = within(nav).getByRole("button", { name: "Team" });
    expect(team).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(team);
    expect(team).toHaveAttribute("aria-expanded", "false");
    expect(within(nav).queryByRole("link", { name: "Members" })).toBeNull();
    expect(await axeViolations(container)).toEqual([]);
  });
});
