import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Carousel, ChipGroup, CloseButton, ColorPicker, Meter, NumberField, SearchField } from "../src/index.ts";
import { axeViolations } from "./a11y";

function Search() {
  const [q, setQ] = useState("");
  return <SearchField label="Search orders" value={q} onChange={setQ} shortcut="/" />;
}

describe("SearchField", () => {
  it("focuses with its shortcut, clears with the button and Escape", async () => {
    const { container } = render(<Search />);
    const box = screen.getByRole("searchbox", { name: "Search orders" });
    fireEvent.keyDown(window, { key: "/" });
    expect(box).toHaveFocus();
    await userEvent.type(box, "pune");
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(box).toHaveValue("");
    await userEvent.type(box, "x{Escape}");
    expect(box).toHaveValue("");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("NumberField", () => {
  it("steps with keys and buttons, and stays inside the limits", async () => {
    const change = vi.fn();
    const { container } = render(<NumberField aria-label="Quantity" defaultValue={2} min={1} max={10} unit="pieces" onValueChange={change} />);
    const spin = screen.getByRole("spinbutton", { name: "Quantity" });
    spin.focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(change).toHaveBeenLastCalledWith(3);
    await userEvent.keyboard("{PageUp}");
    expect(change).toHaveBeenLastCalledWith(10);
    expect(spin).toHaveAttribute("aria-valuetext", "10 pieces");
    await userEvent.click(screen.getByRole("button", { name: "Decrease" }));
    expect(change).toHaveBeenLastCalledWith(9);
    await userEvent.clear(spin);
    await userEvent.type(spin, "40");
    spin.blur();
    expect(change).toHaveBeenLastCalledWith(10);
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Meter, chips and close", () => {
  it("work and are named", async () => {
    const close = vi.fn();
    const { container } = render(
      <>
        <Meter label="Storage" value={42} max={50} high={40} goodWhen="low" valueText="42 of 50 GB" />
        <ChipGroup label="Status" options={[{ value: "paid", label: "Paid", count: 12 }, { value: "late", label: "Late" }]} defaultValue={["paid"]} />
        <CloseButton label="Dismiss message" onClick={close} />
      </>,
    );
    expect(screen.getByRole("meter", { name: "Storage" })).toHaveAttribute("aria-valuetext", "42 of 50 GB");
    expect(container.querySelector(".nv-meter")).toHaveAttribute("data-tone", "bad");
    const late = screen.getByRole("button", { name: "Late" });
    await userEvent.click(late);
    expect(late).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "Dismiss message" }));
    expect(close).toHaveBeenCalled();
    expect(await axeViolations(container)).toEqual([]);
  });
});

function Colour({ onChange }: { onChange: (h: string) => void }) {
  const [c, setC] = useState("#4f46e5");
  return (
    <ColorPicker
      label="Brand colour"
      value={c}
      onChange={(h) => {
        setC(h);
        onChange(h);
      }}
      swatches={[{ hex: "#4f46e5", name: "Indigo" }, { hex: "#0f766e", name: "Teal" }]}
    />
  );
}

describe("ColorPicker", () => {
  it("picks a preset or a typed hex", async () => {
    const change = vi.fn();
    render(<Colour onChange={change} />);
    await userEvent.click(screen.getByRole("button", { name: /Indigo, #4f46e5, Brand colour/ }));
    const dialog = screen.getByRole("dialog", { name: "Brand colour" });
    expect(within(dialog).getByRole("radio", { name: "Indigo" })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(within(dialog).getByRole("radio", { name: "Teal" }));
    expect(change).toHaveBeenLastCalledWith("#0f766e");
    const hex = within(dialog).getByRole("textbox", { name: "Hex" });
    await userEvent.clear(hex);
    await userEvent.type(hex, "#abc");
    expect(change).toHaveBeenLastCalledWith("#aabbcc");
  });
});

describe("Carousel", () => {
  it("names its slides and has controls", async () => {
    const { container } = render(
      <Carousel label="Featured products">
        <div>Quilt</div>
        <div>Stole</div>
        <div>Runner</div>
      </Carousel>,
    );
    const region = screen.getByRole("region", { name: "Featured products" });
    expect(region).toHaveAttribute("aria-roledescription", "carousel");
    expect(within(region).getByRole("group", { name: "2 of 3" })).toHaveTextContent("Stole");
    expect(within(region).getByRole("button", { name: "Previous slide" })).toBeDisabled();
    await userEvent.click(within(region).getByRole("button", { name: "Go to slide 3" }));
    expect(within(region).getByRole("button", { name: "Go to slide 3" })).toHaveAttribute("aria-current", "true");
    expect(await axeViolations(container)).toEqual([]);
  });
});
