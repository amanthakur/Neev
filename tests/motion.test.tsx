import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Sheet, flip, useSpring } from "../src/index.ts";

const setReduced = (on: boolean) =>
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: on && q.includes("reduce"), media: q, addEventListener() {}, removeEventListener() {} }));
afterEach(() => vi.unstubAllGlobals());

describe("useSpring", () => {
  it("springs to its target, keeps a thrown speed, and comes to rest", async () => {
    setReduced(false);
    const seen: number[] = [];
    const onRest = vi.fn();
    const { result } = renderHook(() => useSpring(0, { onUpdate: (v) => seen.push(v), onRest }));
    act(() => result.current.to(100, 2000));
    await waitFor(() => expect(onRest).toHaveBeenCalledWith(100), { timeout: 3000 });
    expect(Math.max(...seen)).toBeGreaterThan(100); // the throw carried it past, then it settled
    expect(result.current.get()).toBe(100);
  });

  it("can be stopped mid-flight", async () => {
    setReduced(false);
    const { result } = renderHook(() => useSpring(0));
    act(() => result.current.to(500));
    await new Promise((r) => setTimeout(r, 60));
    act(() => result.current.stop());
    const at = result.current.get();
    expect(at).toBeGreaterThan(0);
    expect(at).toBeLessThan(500);
    expect(result.current.isMoving()).toBe(false);
  });

  it("jumps straight to the target when people ask for reduced motion", () => {
    setReduced(true);
    const onUpdate = vi.fn();
    const { result } = renderHook(() => useSpring(0, { onUpdate }));
    act(() => result.current.to(80));
    expect(result.current.get()).toBe(80);
    expect(onUpdate).toHaveBeenLastCalledWith(80);
  });
});

describe("flip", () => {
  it("does nothing when the element hasn't moved, or when motion is reduced", () => {
    setReduced(false);
    const el = document.createElement("div");
    document.body.append(el);
    expect(flip(el, el.getBoundingClientRect())).toBeNull();
    setReduced(true);
    expect(flip(el, new DOMRect(50, 50, 10, 10))).toBeNull();
  });
});

describe("Sheet", () => {
  it("opens as a named dialog, resizes from its grabber, and closes", async () => {
    setReduced(true);
    const onChange = vi.fn();
    function Demo() {
      const [open, setOpen] = useState(true);
      return (
        <Sheet
          open={open}
          onOpenChange={(o) => {
            setOpen(o);
            onChange(o);
          }}
          title="Filters"
          description="Narrow the orders"
        >
          <p>Body</p>
        </Sheet>
      );
    }
    render(<Demo />);
    const dlg = screen.getByRole("dialog", { name: "Filters" });
    expect(dlg).toHaveAccessibleDescription("Narrow the orders");
    await userEvent.click(screen.getByRole("button", { name: "Resize sheet, now medium" }));
    expect(screen.getByRole("button", { name: "Resize sheet, now large" })).toBeInTheDocument();
    fireEvent(dlg, new Event("cancel", { cancelable: true }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(false));
  });
});
