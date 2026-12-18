import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ComposerPanel, ComposerTool, DataGrid, EventCalendar, ModelPicker, SettingsModal, SocialButton } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("SettingsModal", () => {
  it("switches sections with arrow keys", async () => {
    render(
      <SettingsModal
        open
        onOpenChange={() => {}}
        sections={[
          { id: "general", label: "General", icon: "settings", content: <p>Studio name</p> },
          { id: "billing", label: "Billing", icon: "rupee", content: <p>Card on file</p> },
        ]}
      />,
    );
    const tab = screen.getByRole("tab", { name: "General" });
    expect(tab).toHaveAttribute("aria-selected", "true");
    tab.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("tab", { name: "Billing" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Card on file");
  });
});

describe("EventCalendar", () => {
  it("lists the chosen day's events and moves by keyboard", async () => {
    const { container } = render(
      <EventCalendar
        defaultMonth="2026-12"
        defaultSelected="2026-12-18"
        locale="en-GB"
        events={[
          { id: "1", title: "Dye batch", start: "2026-12-18T10:30" },
          { id: "2", title: "Wholesale call", start: "2026-12-19" },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { name: "December 2026" })).toBeInTheDocument();
    const day = screen.getByRole("button", { name: /Friday 18 December, 1 event/ });
    expect(screen.getByText("Dye batch", { selector: ".nv-event-cal__agenda span" })).toBeInTheDocument();
    day.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: /Saturday 19 December/ })).toHaveFocus();
    expect(screen.getByRole("heading", { name: /Saturday 19 December/ })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});

type Row = { id: string; item: string; stock: number };
function Grid() {
  const [rows, setRows] = useState<Row[]>([{ id: "a", item: "Quilt", stock: 4 }, { id: "b", item: "Stole", stock: 9 }]);
  return (
    <DataGrid
      label="Stock"
      rows={rows}
      onRowsChange={setRows}
      columns={[
        { key: "item", label: "Item", editable: true },
        { key: "stock", label: "In stock", type: "number", align: "end", editable: true, validate: (v) => (Number.isNaN(Number(v)) || v === "" ? "Enter a number." : undefined) },
      ]}
    />
  );
}

describe("DataGrid", () => {
  it("edits by typing, saves with Enter and refuses bad values", async () => {
    render(<Grid />);
    const first = screen.getByRole("gridcell", { name: "Quilt" });
    first.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("gridcell", { name: "4" })).toHaveFocus();
    await userEvent.keyboard("x");
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("Enter a number.");
    await userEvent.keyboard("{Escape}");
    await userEvent.keyboard("7{Enter}");
    expect(screen.getByRole("gridcell", { name: "7" })).toBeInTheDocument();
    expect(screen.getByRole("gridcell", { name: "9" })).toHaveFocus();
  });
});

describe("Small AI and sign-in blocks", () => {
  it("are named and pressable", async () => {
    const pick = vi.fn();
    const { container } = render(
      <>
        <SocialButton provider="GitHub" />
        <ComposerPanel title="Files in context" icon="doc" onClose={() => {}}>
          <p>lookbook.pdf</p>
        </ComposerPanel>
        <ComposerTool label="Web search" icon="globe" pressed={false} onPressedChange={pick} />
        <ModelPicker value="fast" onChange={() => {}} models={[{ id: "fast", label: "Neev Fast" }, { id: "deep", label: "Neev Deep", description: "Slower, thinks first" }]} />
      </>,
    );
    expect(screen.getByRole("button", { name: "Continue with GitHub" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Files in context" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Web search" }));
    expect(pick).toHaveBeenCalledWith(true);
    await userEvent.click(screen.getByRole("button", { name: "Model: Neev Fast" }));
    expect(within(screen.getByRole("dialog", { name: "Model" })).getByRole("option", { name: /Neev Deep/ })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});
