import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Calendar, Combobox, DatePicker, DateTimePicker, InlineEdit, Label, Range, TimePicker, parseTypedDate, parseTypedTime } from "../src/index.ts";
import { axeViolations } from "./a11y";

describe("date parsing", () => {
  it("reads dates in the locale's order and in words", () => {
    expect(parseTypedDate("15/12/2026", "en-IN")).toBe("2026-12-15");
    expect(parseTypedDate("12/15/2026", "en-US")).toBe("2026-12-15");
    expect(parseTypedDate("2026-12-15")).toBe("2026-12-15");
    expect(parseTypedDate("15 Dec 26", "en-GB")).toBe("2026-12-15");
    expect(parseTypedDate("Dec 15 2026", "en-US")).toBe("2026-12-15");
    expect(parseTypedDate("31/02/2026", "en-IN")).toBeNull();
    expect(parseTypedDate("soon")).toBeNull();
  });
  it("reads times", () => {
    expect(parseTypedTime("9:30pm")).toBe("21:30");
    expect(parseTypedTime("930")).toBe("09:30");
    expect(parseTypedTime("12am")).toBe("00:00");
    expect(parseTypedTime("21.05")).toBe("21:05");
    expect(parseTypedTime("25:00")).toBeNull();
  });
});

describe("Calendar", () => {
  it("is a grid that moves by day, week and month with the keyboard", async () => {
    const onChange = vi.fn();
    const { container } = render(<Calendar defaultValue="2026-12-15" onChange={onChange} locale="en-GB" min="2026-12-02" isDisabled={(d) => d === "2026-12-25"} />);
    expect(screen.getByText("December 2026")).toBeInTheDocument();
    const grid = screen.getByRole("grid", { name: "December 2026" });
    const selected = within(grid).getByRole("button", { name: "Tuesday, 15 December 2026" });
    expect(selected.closest("td")).toHaveAttribute("aria-selected", "true");
    selected.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(within(grid).getByRole("button", { name: "Wednesday, 16 December 2026" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("2026-12-23");
    await userEvent.keyboard("{PageDown}");
    expect(screen.getByRole("grid", { name: "January 2027" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Saturday, 23 January 2027" })).toHaveFocus();
    await userEvent.keyboard("{PageUp}{PageUp}{PageUp}");
    // Clamped to the minimum date.
    expect(screen.getByRole("button", { name: "Wednesday, 2 December 2026" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Friday, 25 December 2026" }));
    expect(onChange).toHaveBeenLastCalledWith("2026-12-23");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("DatePicker", () => {
  it("accepts typed dates and picks from the calendar", async () => {
    function Demo() {
      const [v, setV] = useState<string | null>(null);
      return (
        <>
          <Label htmlFor="d">Delivery date</Label>
          <DatePicker id="d" value={v} onChange={setV} locale="en-GB" name="delivery" />
          <output>{v ?? "none"}</output>
        </>
      );
    }
    const { container } = render(<Demo />);
    const input = screen.getByRole("combobox", { name: "Delivery date" });
    await userEvent.type(input, "15/12/2026{Enter}");
    expect(screen.getByText("2026-12-15")).toBeInTheDocument();
    expect(input).toHaveValue("15 Dec 2026");
    expect(container.querySelector('input[name="delivery"]')).toHaveValue("2026-12-15");

    await userEvent.clear(input);
    await userEvent.type(input, "not a date{Enter}");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText(/Enter a date like/)).toBeInTheDocument();

    await userEvent.keyboard("{ArrowDown}");
    const dialog = screen.getByRole("dialog", { name: "Choose a date" });
    const focused = document.activeElement as HTMLElement;
    expect(dialog).toContainElement(focused);
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(screen.getByText("2026-12-16")).toBeInTheDocument();
    expect(input).toHaveFocus();
    expect(input).not.toHaveAttribute("aria-invalid");
  });
});

describe("TimePicker", () => {
  it("suggests times, takes typed ones, and follows the listbox pattern", async () => {
    const onChange = vi.fn();
    render(
      <>
        <Label htmlFor="t">Pickup</Label>
        <TimePicker id="t" onChange={onChange} interval={60} min="09:00" max="18:00" locale="en-US" />
      </>,
    );
    const box = screen.getByRole("combobox", { name: "Pickup" });
    await userEvent.click(box);
    expect(screen.getAllByRole("option")).toHaveLength(10);
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("10:00");
    expect(box).toHaveValue("10:00 AM");
    await userEvent.clear(box);
    await userEvent.type(box, "4:15pm{Escape}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("16:15");
    await userEvent.clear(box);
    await userEvent.type(box, "8pm{Escape}{Enter}");
    expect(box).toHaveAttribute("aria-invalid", "true");
  });
});

describe("DateTimePicker", () => {
  it("joins a date and a time into one value", async () => {
    const onChange = vi.fn();
    render(<DateTimePicker label="Delivery" onChange={onChange} locale="en-GB" />);
    expect(screen.getByRole("group", { name: "Delivery" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Delivery time" })).toBeDisabled();
    await userEvent.type(screen.getByRole("combobox", { name: "Delivery date" }), "15/12/2026{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("2026-12-15T00:00");
    const time = screen.getByRole("combobox", { name: "Delivery time" });
    await userEvent.clear(time);
    await userEvent.type(time, "14:30{Escape}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("2026-12-15T14:30");
  });
});

const CITIES = [
  { value: "jai", label: "Jaipur", group: "Rajasthan" },
  { value: "udr", label: "Udaipur", group: "Rajasthan" },
  { value: "pun", label: "Pune", group: "Maharashtra", description: "Warehouse" },
  { value: "mum", label: "Mumbai", group: "Maharashtra" },
  { value: "nag", label: "Nagpur", group: "Maharashtra", disabled: true },
];

describe("Combobox", () => {
  it("filters as you type and picks with the keyboard", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <>
        <Label htmlFor="c">City</Label>
        <Combobox id="c" options={CITIES} onChange={onChange} clearable />
      </>,
    );
    const box = screen.getByRole("combobox", { name: "City" });
    await userEvent.click(box);
    expect(screen.getByRole("group", { name: "Rajasthan" })).toBeInTheDocument();
    await userEvent.type(box, "pu");
    const opts = screen.getAllByRole("option");
    expect(opts.map((o) => o.textContent)).toEqual(["Jaipur", "Udaipur", "PuneWarehouse", "Nagpur"]);
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("pun");
    expect(box).toHaveValue("Pune");
    expect(screen.queryByRole("listbox")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenLastCalledWith(null);
    await userEvent.type(box, "zzz");
    expect(screen.getByText("Nothing matches “zzz”")).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it("picks several values as removable tags, skipping disabled options", async () => {
    function Demo() {
      const [v, setV] = useState<string[]>(["jai"]);
      return (
        <>
          <Label htmlFor="m">Ship to</Label>
          <Combobox id="m" multiple options={CITIES} value={v} onChange={setV} name="cities" />
          <output>{v.join(",")}</output>
        </>
      );
    }
    const { container } = render(<Demo />);
    const box = screen.getByRole("combobox", { name: "Ship to" });
    await userEvent.click(box);
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true");
    await userEvent.click(screen.getByRole("option", { name: /Mumbai/ }));
    await userEvent.click(screen.getByRole("option", { name: /Nagpur/ }));
    expect(screen.getByText("jai,mum")).toBeInTheDocument();
    expect(container.querySelectorAll('input[name="cities"]')).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: "Remove Jaipur" }));
    expect(screen.getByText("mum")).toBeInTheDocument();
    box.focus();
    await userEvent.keyboard("{Backspace}");
    expect(screen.queryByRole("list", { name: "Selected" })).toBeNull();
  });

  it("lets the parent search a server", async () => {
    const onSearch = vi.fn();
    render(<Combobox aria-labelledby="x" options={[]} loading onSearch={onSearch} />);
    await userEvent.type(screen.getByRole("combobox"), "ja");
    expect(onSearch).toHaveBeenLastCalledWith("ja");
    expect(screen.getByText("Loading…")).toBeInTheDocument();
  });
});

describe("Range", () => {
  it("is a labelled slider with a formatted value", async () => {
    const onChange = vi.fn();
    render(<Range label="Discount" min={0} max={50} step={5} defaultValue={10} formatValue={(v) => `${v}%`} onChange={onChange} />);
    const slider = screen.getByRole("slider", { name: "Discount" });
    expect(slider).toHaveAttribute("aria-valuetext", "10%");
    fireEvent.change(slider, { target: { value: "15" } });
    expect(onChange).toHaveBeenLastCalledWith(15);
    expect(screen.getByText("15%")).toBeInTheDocument();
  });
});

describe("InlineEdit", () => {
  it("gives the field back its focus when a slow save fails, so Escape still works", async () => {
    render(<InlineEdit label="Product name" defaultValue="Dabu quilt" onConfirm={() => new Promise((r) => setTimeout(() => r("The shop is offline"), 60))} />);
    await userEvent.click(screen.getByRole("button", { name: "Dabu quilt, edit Product name" }));
    const field = screen.getByRole("textbox");
    await userEvent.type(field, " two{Enter}");
    expect(field).toBeDisabled();
    field.blur(); // Browsers drop focus from a disabled field.
    expect(await screen.findByRole("alert")).toHaveTextContent("The shop is offline");
    expect(screen.getByRole("textbox")).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(await screen.findByRole("button", { name: "Dabu quilt, edit Product name" })).toHaveFocus();
  });
  it("edits in place: Enter confirms, Escape cancels, errors keep it open", async () => {
    const onConfirm = vi.fn((v: string) => (v.length > 20 ? "Keep it under 20 characters" : undefined));
    const { container } = render(<InlineEdit label="Product name" defaultValue="Dabu quilt" onConfirm={onConfirm} />);
    const read = screen.getByRole("button", { name: "Dabu quilt, edit Product name" });
    await userEvent.click(read);
    const field = screen.getByRole("textbox", { name: "Product name" });
    expect(field).toHaveFocus();
    await userEvent.clear(field);
    await userEvent.type(field, "Indigo dabu quilt{Enter}");
    expect(onConfirm).toHaveBeenLastCalledWith("Indigo dabu quilt");
    const read2 = screen.getByRole("button", { name: "Indigo dabu quilt, edit Product name" });
    expect(read2).toHaveFocus();

    await userEvent.click(read2);
    await userEvent.type(screen.getByRole("textbox"), " with kantha border{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent("Keep it under 20 characters");
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    await waitFor(() => expect(screen.getByRole("textbox")).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Indigo dabu quilt, edit Product name" })).toHaveFocus();
    expect(await axeViolations(container)).toEqual([]);
  });
});
