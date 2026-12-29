"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, useContext, useId, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { arrowKey, useControllable, useIsoLayoutEffect } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
const TabsCtx = createContext(null);
const useTabs = () => {
    const ctx = useContext(TabsCtx);
    if (!ctx)
        throw new Error("Tabs parts must be inside <Tabs>.");
    return ctx;
};
const safe = (v) => v.replace(/[^\w-]/g, "_");
/** Switch between views of the same thing. Arrow keys move between tabs, Home and End jump to the ends. */
export function Tabs({ value, defaultValue, onValueChange, variant = "pill", className, ...props }) {
    const [current, setValue] = useControllable(value, defaultValue, onValueChange);
    const base = useId();
    // How many panels are on the page. Tabs only point at a panel (aria-controls) when one exists,
    // so tabs used as a plain filter, with no panels, don't point at nothing.
    const [panels, setPanels] = useState(0);
    return (_jsx(TabsCtx.Provider, { value: { value: current, setValue, base, variant, panels, setPanels }, children: _jsx("div", { className: cx("nv-tabs", className), ...props }) }));
}
/** Holds the tabs. Give it an aria-label when no visible heading names it. The selection indicator
 *  slides to the chosen tab. */
export function TabsList({ className, children, ...props }) {
    const { value, variant } = useTabs();
    const ref = useRef(null);
    const [box, setBox] = useState(null);
    useIsoLayoutEffect(() => {
        const list = ref.current;
        if (!list)
            return;
        const measure = () => {
            const tab = list.querySelector('[role="tab"][aria-selected="true"]');
            setBox(tab ? { x: tab.offsetLeft, y: tab.offsetTop, w: tab.offsetWidth, h: tab.offsetHeight } : null);
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(list);
        return () => ro.disconnect();
    }, [value]);
    const onKeyDown = (e) => {
        const tabs = Array.from(ref.current?.querySelectorAll('[role="tab"]:not(:disabled)') ?? []);
        const at = tabs.indexOf(document.activeElement);
        if (at < 0)
            return;
        const key = arrowKey(e);
        const next = key === "ArrowRight" ? at + 1 : key === "ArrowLeft" ? at - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
        if (next === null)
            return;
        e.preventDefault();
        const tab = tabs[(next + tabs.length) % tabs.length];
        tab.focus();
        tab.click();
    };
    return (_jsxs("div", { ref: ref, role: "tablist", className: cx("nv-tabs__list", className), "data-variant": variant, onKeyDown: onKeyDown, ...props, children: [box && (_jsx("span", { className: "nv-tabs__indicator", "aria-hidden": "true", style: variant === "pill"
                    ? { translate: `${box.x}px ${box.y}px`, width: box.w, height: box.h }
                    : { translate: `${box.x}px ${box.y + box.h - 2}px`, width: box.w } })), children] }));
}
export function TabsTrigger({ value, icon, className, children, ...props }) {
    const ctx = useTabs();
    const selected = ctx.value === value;
    const id = `${ctx.base}-${safe(value)}`;
    return (_jsxs("button", { type: "button", role: "tab", id: `${id}-tab`, "aria-selected": selected, "aria-controls": selected && ctx.panels > 0 ? `${id}-panel` : undefined, tabIndex: selected ? 0 : -1, className: cx("nv-tabs__tab", className), onClick: () => ctx.setValue(value), ...props, children: [icon && _jsx(Icon, { name: icon }), children] }));
}
/** The content for one tab. Only the open panel is rendered. */
export function TabsPanel({ value, className, ...props }) {
    const ctx = useTabs();
    const { setPanels } = ctx;
    const open = ctx.value === value;
    useIsoLayoutEffect(() => {
        if (!open)
            return;
        setPanels((n) => n + 1);
        return () => setPanels((n) => n - 1);
    }, [open, setPanels]);
    if (!open)
        return null;
    const id = `${ctx.base}-${safe(value)}`;
    return _jsx("div", { role: "tabpanel", id: `${id}-panel`, "aria-labelledby": `${id}-tab`, tabIndex: 0, className: cx("nv-tabs__panel", className), ...props });
}
