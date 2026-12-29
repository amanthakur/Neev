"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// A sheet that rises from the bottom. Drag its top to resize it between medium and large, throw it
// down to close it, or grab it mid-flight. Built on <dialog>, so focus stays inside and Escape closes.
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { useSpring } from "../lib/motion.js";
import { Icon } from "../lib/icons.js";
const HEIGHT = { medium: 0.5, large: 0.92 };
export function Sheet({ open, onOpenChange, title, description, detents = ["medium", "large"], defaultDetent, onDetentChange, children, className }) {
    const tr = useLabels();
    const dialog = useRef(null);
    const panel = useRef(null);
    const id = useId();
    const [detent, setDetent] = useState(defaultDetent ?? detents[0]);
    const drag = useRef(null);
    const closing = useRef(false);
    const vh = () => (typeof window === "undefined" ? 800 : window.innerHeight);
    // Offset from the top of the large height: 0 is large, larger numbers sit lower.
    const offsetFor = (d) => (HEIGHT.large - HEIGHT[d]) * vh();
    const closedOffset = () => HEIGHT.large * vh() + 24;
    const spring = useSpring(0, {
        stiffness: 420,
        damping: 40,
        onUpdate: (y) => {
            if (panel.current)
                panel.current.style.transform = `translateY(${Math.max(-24, y)}px)`;
        },
        onRest: (y) => {
            if (closing.current && y >= closedOffset() - 1) {
                closing.current = false;
                dialog.current?.close();
            }
        },
    });
    const settle = (d, velocity) => {
        setDetent(d);
        onDetentChange?.(d);
        spring.to(offsetFor(d), velocity);
    };
    const dismiss = (velocity) => {
        closing.current = true;
        spring.to(closedOffset(), velocity);
    };
    useLayoutEffect(() => {
        const d = dialog.current;
        if (!d)
            return;
        if (open && !d.open) {
            closing.current = false;
            d.showModal();
            spring.set(closedOffset());
            const start = defaultDetent ?? detents[0];
            setDetent(start);
            spring.to(offsetFor(start));
        }
        else if (!open && d.open && !closing.current) {
            dismiss();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);
    useEffect(() => {
        const onResize = () => spring.set(offsetFor(detent));
        addEventListener("resize", onResize);
        return () => removeEventListener("resize", onResize);
    });
    const down = (e) => {
        if (e.target.closest("button:not(.nv-sheet__grabber)"))
            return;
        e.currentTarget.setPointerCapture(e.pointerId);
        spring.stop(); // grab it mid-flight
        drag.current = { y0: e.clientY, off0: spring.get(), last: e.clientY, t: performance.now(), v: 0 };
    };
    const move = (e) => {
        const d = drag.current;
        if (!d)
            return;
        let y = d.off0 + (e.clientY - d.y0);
        // Past the top, it resists like a rubber band.
        if (y < 0)
            y = -Math.sqrt(-y) * 2;
        const now = performance.now();
        d.v = ((e.clientY - d.last) / Math.max(1, now - d.t)) * 1000;
        d.last = e.clientY;
        d.t = now;
        spring.set(y);
    };
    const up = () => {
        const d = drag.current;
        if (!d)
            return;
        drag.current = null;
        // Where it would land if it kept its speed for a moment.
        const projected = spring.get() + d.v * 0.18;
        const options = detents.map((x) => ({ x, y: offsetFor(x) }));
        const lowest = Math.max(...options.map((o) => o.y));
        if (projected > lowest + (closedOffset() - lowest) * 0.35)
            return dismiss(d.v);
        const nearest = options.reduce((a, b) => (Math.abs(b.y - projected) < Math.abs(a.y - projected) ? b : a));
        settle(nearest.x, d.v);
    };
    const cycle = () => {
        const i = detents.indexOf(detent);
        settle(detents[(i + 1) % detents.length]);
    };
    return (_jsx("dialog", { ref: dialog, className: cx("nv-sheet", className), "aria-labelledby": `${id}-t`, "aria-describedby": description ? `${id}-d` : undefined, onCancel: (e) => {
            e.preventDefault();
            dismiss();
        }, onClose: () => onOpenChange(false), onClick: (e) => {
            if (e.target === dialog.current)
                dismiss();
        }, children: _jsxs("div", { ref: panel, className: "nv-sheet__panel", style: { height: `${HEIGHT.large * 100}dvh` }, children: [_jsxs("div", { className: "nv-sheet__head", onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up, children: [detents.length > 1 && (_jsx("button", { type: "button", className: "nv-sheet__grabber", "aria-label": tr("Resize sheet, now {detent}", { detent }), onClick: cycle, children: _jsx("span", { "aria-hidden": "true" }) })), _jsxs("div", { className: "nv-sheet__titles", children: [_jsx("h2", { id: `${id}-t`, children: title }), description && _jsx("p", { id: `${id}-d`, children: description })] }), _jsx("button", { type: "button", className: "nv-sheet__close", "aria-label": tr("Close"), onClick: () => dismiss(), children: _jsx(Icon, { name: "close" }) })] }), _jsx("div", { className: "nv-sheet__body", children: children })] }) }));
}
