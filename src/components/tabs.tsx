"use client";

import { createContext, useContext, useId, useRef, useState, type ComponentProps, type KeyboardEvent } from "react";
import { cx } from "../lib/cx.ts";
import { arrowKey, useControllable, useIsoLayoutEffect } from "../lib/hooks.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";

type TabsState = { value: string; setValue: (v: string) => void; base: string; variant: "pill" | "line"; panels: number; setPanels: (fn: (n: number) => number) => void };
const TabsCtx = createContext<TabsState | null>(null);
const useTabs = () => {
  const ctx = useContext(TabsCtx);
  if (!ctx) throw new Error("Tabs parts must be inside <Tabs>.");
  return ctx;
};
const safe = (v: string) => v.replace(/[^\w-]/g, "_");

export type TabsProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
  value?: string;
  defaultValue: string;
  onValueChange?: (value: string) => void;
  /** pill: a segmented control. line: an underline under the active tab. */
  variant?: "pill" | "line";
};

/** Switch between views of the same thing. Arrow keys move between tabs, Home and End jump to the ends. */
export function Tabs({ value, defaultValue, onValueChange, variant = "pill", className, ...props }: TabsProps) {
  const [current, setValue] = useControllable(value, defaultValue, onValueChange);
  const base = useId();
  // How many panels are on the page. Tabs only point at a panel (aria-controls) when one exists,
  // so tabs used as a plain filter, with no panels, don't point at nothing.
  const [panels, setPanels] = useState(0);
  return (
    <TabsCtx.Provider value={{ value: current, setValue, base, variant, panels, setPanels }}>
      <div className={cx("nv-tabs", className)} {...props} />
    </TabsCtx.Provider>
  );
}

/** Holds the tabs. Give it an aria-label when no visible heading names it. The selection indicator
 *  slides to the chosen tab. */
export function TabsList({ className, children, ...props }: ComponentProps<"div">) {
  const { value, variant } = useTabs();
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  useIsoLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    const measure = () => {
      const tab = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      setBox(tab ? { x: tab.offsetLeft, y: tab.offsetTop, w: tab.offsetWidth, h: tab.offsetHeight } : null);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [value]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const tabs = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)') ?? []);
    const at = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const key = arrowKey(e);
    const next =
      key === "ArrowRight" ? at + 1 : key === "ArrowLeft" ? at - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const tab = tabs[(next + tabs.length) % tabs.length];
    tab.focus();
    tab.click();
  };

  return (
    <div ref={ref} role="tablist" className={cx("nv-tabs__list", className)} data-variant={variant} onKeyDown={onKeyDown} {...props}>
      {box && (
        <span
          className="nv-tabs__indicator"
          aria-hidden="true"
          style={
            variant === "pill"
              ? { translate: `${box.x}px ${box.y}px`, width: box.w, height: box.h }
              : { translate: `${box.x}px ${box.y + box.h - 2}px`, width: box.w }
          }
        />
      )}
      {children}
    </div>
  );
}

export function TabsTrigger({ value, icon, className, children, ...props }: ComponentProps<"button"> & { value: string; icon?: IconSource }) {
  const ctx = useTabs();
  const selected = ctx.value === value;
  const id = `${ctx.base}-${safe(value)}`;
  return (
    <button
      type="button"
      role="tab"
      id={`${id}-tab`}
      aria-selected={selected}
      aria-controls={selected && ctx.panels > 0 ? `${id}-panel` : undefined}
      tabIndex={selected ? 0 : -1}
      className={cx("nv-tabs__tab", className)}
      onClick={() => ctx.setValue(value)}
      {...props}
    >
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

/** The content for one tab. Only the open panel is rendered. */
export function TabsPanel({ value, className, ...props }: ComponentProps<"div"> & { value: string }) {
  const ctx = useTabs();
  const { setPanels } = ctx;
  const open = ctx.value === value;
  useIsoLayoutEffect(() => {
    if (!open) return;
    setPanels((n) => n + 1);
    return () => setPanels((n) => n - 1);
  }, [open, setPanels]);
  if (!open) return null;
  const id = `${ctx.base}-${safe(value)}`;
  return <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab`} tabIndex={0} className={cx("nv-tabs__panel", className)} {...props} />;
}
