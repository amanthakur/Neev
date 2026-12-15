"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { cloneElement, useEffect, useId, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useIsoLayoutEffect, usePosition } from "../lib/hooks.js";
/** A short hint on hover and keyboard focus. It describes the element it is attached to, so screen
 *  readers read it after the element's name. Escape hides it. */
export function Tooltip({ content, children, side = "top", align = "center", delay = 300, describes = true, className }) {
    const id = useId();
    const [open, setOpen] = useState(false);
    const anchor = useRef(null);
    const tip = useRef(null);
    const timer = useRef(undefined);
    const show = (wait) => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setOpen(true), wait);
    };
    const hide = () => {
        clearTimeout(timer.current);
        setOpen(false);
    };
    useEffect(() => () => clearTimeout(timer.current), []);
    useEffect(() => {
        if (!open)
            return;
        const onKey = (e) => e.key === "Escape" && setOpen(false);
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open]);
    useIsoLayoutEffect(() => {
        const el = tip.current;
        if (!el)
            return;
        if (open && !el.matches(":popover-open"))
            el.showPopover?.();
        if (!open && el.matches?.(":popover-open"))
            el.hidePopover?.();
    }, [open]);
    const pos = usePosition(open, anchor, tip, { side, align, offset: 8 });
    const described = [children.props["aria-describedby"], describes && id].filter(Boolean).join(" ") || undefined;
    return (_jsxs(_Fragment, { children: [_jsx("span", { ref: anchor, className: "nv-tooltip-anchor", onPointerEnter: (e) => e.pointerType === "mouse" && show(delay), onPointerLeave: hide, onFocus: () => show(0), onBlur: hide, children: cloneElement(children, { "aria-describedby": described }) }), _jsx("span", { ref: tip, id: id, role: "tooltip", "aria-hidden": describes ? undefined : true, popover: "manual", hidden: !open, className: cx("nv-tooltip", className), style: { top: pos?.top ?? -9999, left: pos?.left ?? -9999 }, children: content })] }));
}
