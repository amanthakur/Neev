import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Button, Input, NumberRoll, PressMotion, SegmentedControl, ThemeProvider, useDone, useEntrance } from "../src/index.ts";
import { pressScale } from "../src/lib/press.tsx";

afterEach(() => vi.useRealTimers());

describe("press motion", () => {
  it("keeps a quick tap down long enough to see, and sinks big things less", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    render(<ThemeProvider><Button>Save</Button></ThemeProvider>);
    const b = screen.getByRole("button");
    fireEvent.pointerDown(b, { button: 0 });
    fireEvent.pointerUp(b);
    expect(b).toHaveAttribute("data-pressed");
    act(() => vi.advanceTimersByTime(150));
    expect(b).not.toHaveAttribute("data-pressed");
    expect(pressScale(36)).toBeLessThan(pressScale(120));
    expect(pressScale(600)).toBeGreaterThan(0.98);
  });

  it("a second tap is not cut short by the first", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    render(<><PressMotion /><Button>Save</Button></>);
    const b = screen.getByRole("button");
    fireEvent.pointerDown(b, { button: 0 });
    fireEvent.pointerUp(b);
    act(() => vi.advanceTimersByTime(60));
    fireEvent.pointerDown(b, { button: 0 });
    act(() => vi.advanceTimersByTime(80));
    expect(b).toHaveAttribute("data-pressed");
  });

  it("lets go at once when the page scrolls instead, and leaves disabled buttons alone", () => {
    render(<><PressMotion /><Button>Go</Button><Button disabled>Off</Button></>);
    const [go, off] = screen.getAllByRole("button");
    fireEvent.pointerDown(go, { button: 0 });
    fireEvent.pointerCancel(go);
    expect(go).not.toHaveAttribute("data-pressed");
    fireEvent.pointerDown(off, { button: 0 });
    expect(off).not.toHaveAttribute("data-pressed");
  });

  it("the icon acts for a moment and names itself", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    render(<><PressMotion /><Button size="icon" icon="bell" aria-label="Alerts" /></>);
    const b = screen.getByRole("button");
    expect(b.querySelector('[data-icon="bell"]')).toBeTruthy();
    fireEvent.click(b);
    expect(b).toHaveAttribute("data-acted");
    act(() => vi.advanceTimersByTime(800));
    expect(b).not.toHaveAttribute("data-acted");
  });

  it("things make an entrance only after a press", () => {
    const Thing = () => <p data-testid="t" data-enter={useEntrance() || undefined} />;
    vi.useFakeTimers({ toFake: ["performance"], now: 0 });
    vi.advanceTimersByTime(60_000);
    const { rerender } = render(<><PressMotion /><Thing key="a" /></>);
    expect(screen.getByTestId("t")).not.toHaveAttribute("data-enter");
    fireEvent.pointerDown(document.body);
    rerender(<><PressMotion /><Thing key="b" /></>);
    expect(screen.getByTestId("t")).toHaveAttribute("data-enter");
  });
});

describe("results you can see", () => {
  it("a field shakes when it is turned down, not when it opens that way", async () => {
    const animate = vi.fn();
    HTMLElement.prototype.animate = animate as never;
    const page = (bad: boolean) => <><PressMotion /><Input aria-label="Old" aria-invalid /><Input aria-label="Email" aria-invalid={bad || undefined} /></>;
    const { rerender } = render(page(false));
    await act(async () => {});
    expect(animate).not.toHaveBeenCalled();
    rerender(page(true));
    await act(async () => {});
    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate.mock.contexts[0]).toBe(screen.getByLabelText("Email"));
    delete (HTMLElement.prototype as { animate?: unknown }).animate;
  });

  it("a button says it worked, then its label comes back", () => {
    vi.useFakeTimers();
    const Save = () => {
      const [saved, mark] = useDone(1000);
      return <Button done={saved && "Saved"} onClick={mark}>Save changes</Button>;
    };
    render(<Save />);
    const b = screen.getByRole("button", { name: "Save changes" });
    fireEvent.click(b);
    expect(b.querySelector("[aria-live]")).toHaveTextContent("Saved");
    act(() => vi.advanceTimersByTime(1100));
    expect(b.querySelector("[aria-live]")).toBeEmptyDOMElement();
  });

  it("only the figures that changed roll, in the right direction", () => {
    const { container, rerender } = render(<NumberRoll value="₹1,240" />);
    expect(container.querySelector(".nv-roll")).toBeNull();
    rerender(<NumberRoll value="₹1,250" />);
    expect([...container.querySelectorAll("[data-new]")].map((n) => n.textContent)).toEqual(["5"]);
    expect(container.querySelector(".nv-roll")).toHaveAttribute("data-dir", "up");
    expect(container.querySelector(".nv-sr-only")).toHaveTextContent("₹1,250");
    rerender(<NumberRoll value="₹900" />);
    expect(container.querySelector(".nv-roll")).toHaveAttribute("data-dir", "down");
  });

  it("the segmented control still marks the choice before it is measured", () => {
    render(<SegmentedControl label="View" options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "B" }));
    expect(screen.getByRole("button", { name: "B" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("group")).not.toHaveAttribute("data-slide");
  });
});
