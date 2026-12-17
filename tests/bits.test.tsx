import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmationDialog, CopyButton, CounterLabel, Details, KeybindingHint, RelativeTime, Truncate, UnderlineNav, formatRelative, useConfirm } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("CounterLabel", () => {
  it("caps big numbers and says what it counts", () => {
    const { container } = render(
      <>
        <CounterLabel count={140} label="open issues" />
        <CounterLabel count={0} hideZero />
      </>,
    );
    expect(container).toHaveTextContent("99+");
    expect(container).toHaveTextContent("More than 99 open issues");
    expect(container.querySelectorAll(".nv-counter")).toHaveLength(1);
  });
});

describe("KeybindingHint", () => {
  it("names the keys in words", () => {
    render(<KeybindingHint keys="Mod+Shift+K" />);
    expect(screen.getByText("Command Shift K")).toHaveClass("nv-sr-only");
  });
});

describe("RelativeTime", () => {
  it("formats past and future times", () => {
    const now = new Date("2026-12-16T12:00:00Z");
    expect(formatRelative(new Date("2026-12-16T09:00:00Z"), now, "en")).toBe("3 hours ago");
    expect(formatRelative(new Date("2026-12-18T12:00:00Z"), now, "en")).toBe("in 2 days");
    expect(formatRelative(new Date("2026-12-16T11:59:50Z"), now, "en")).toBe("now");
  });
  it("keeps the exact time in datetime", () => {
    render(<RelativeTime date="2026-01-02T03:04:05Z" />);
    expect(screen.getByRole("time")).toHaveAttribute("datetime", "2026-01-02T03:04:05.000Z");
  });
});

describe("CopyButton", () => {
  it("copies and says so", async () => {
    const user = userEvent.setup();
    const write = vi.spyOn(navigator.clipboard, "writeText");
    render(<CopyButton value="npm i neev" label="Copy command" iconOnly />);
    await user.click(screen.getByRole("button", { name: "Copy command" }));
    expect(write).toHaveBeenCalledWith("npm i neev");
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });
});

describe("Truncate and Details", () => {
  it("keep the full text and open natively", async () => {
    const { container } = render(
      <>
        <Truncate title="feature/very-long-branch-name" maxWidth={80}>feature/very-long-branch-name</Truncate>
        <Details summary="Advanced settings">Webhooks and API keys.</Details>
      </>,
    );
    expect(screen.getByTitle("feature/very-long-branch-name")).toHaveStyle({ maxWidth: "80px" });
    const summary = screen.getByText("Advanced settings");
    await userEvent.click(summary);
    expect(container.querySelector("details")).toHaveAttribute("open");
    expect(await axeViolations(container)).toEqual([]);
  });
});

function Confirming({ onResult }: { onResult: (yes: boolean) => void }) {
  const [confirm, dialog] = useConfirm();
  return (
    <>
      <button onClick={async () => onResult(await confirm({ title: "Delete 3 orders?", confirmLabel: "Delete 3 orders", tone: "danger" }))}>Delete</button>
      {dialog}
    </>
  );
}

describe("useConfirm", () => {
  it("resolves true on confirm and false on cancel, starting on Cancel", async () => {
    const result = vi.fn();
    render(<Confirming onResult={result} />);
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    const dialog = await screen.findByRole("dialog", { name: /Delete 3 orders\?/ });
    expect(within(dialog).getByRole("button", { name: "Cancel" })).toHaveFocus();
    await userEvent.click(within(dialog).getByRole("button", { name: "Delete 3 orders" }));
    expect(result).toHaveBeenLastCalledWith(true);
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(result).toHaveBeenLastCalledWith(false);
  });
  it("ConfirmationDialog reports Escape as cancel", async () => {
    function Host() {
      const [open, setOpen] = useState(true);
      return <ConfirmationDialog open={open} title="Leave without saving?" onClose={(yes) => { setOpen(false); onClose(yes); }} />;
    }
    const onClose = vi.fn();
    render(<Host />);
    await act(async () => {
      screen.getByRole("dialog").dispatchEvent(new Event("cancel", { cancelable: true }));
    });
    expect(onClose).toHaveBeenCalledWith(false);
  });
});

describe("UnderlineNav", () => {
  it("marks the current page", async () => {
    const { container } = render(
      <UnderlineNav label="Repository" items={[{ label: "Code", href: "#code", icon: "code", current: true }, { label: "Issues", href: "#issues", counter: 12 }]} />,
    );
    const nav = screen.getByRole("navigation", { name: "Repository" });
    expect(within(nav).getByRole("link", { name: "Code" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: /Issues/ })).toHaveTextContent("12");
    expect(await axeViolations(container)).toEqual([]);
  });
});
