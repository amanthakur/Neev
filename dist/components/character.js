"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { cx } from "../lib/cx.js";
import { reducedMotion } from "../lib/motion.js";
import { NeevCharacterArt, named } from "./brand.js";
const LOOK = { ahead: [0, 0], left: [-6, 0], right: [6, 0], up: [2, -6], down: [0, 6] };
/** One of Neev's four characters. Use one where a page needs a face: nothing here yet, all done, page
 *  not found, an agent that is talking. One on a page is enough. */
export function NeevCharacter({ kind = "round", mood = "calm", state = "idle", look = "ahead", size = 96, color, label, className }) {
    const el = useRef(null);
    useEffect(() => {
        if (look !== "pointer" || reducedMotion())
            return;
        let raf = 0;
        const move = (e) => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                const node = el.current;
                if (!node)
                    return;
                const r = node.getBoundingClientRect();
                const dx = e.clientX - (r.left + r.width / 2);
                const dy = e.clientY - (r.top + r.height * 0.47);
                const far = Math.hypot(dx, dy) || 1;
                const reach = Math.min(7, far / 14);
                node.style.setProperty("--look-x", `${((dx / far) * reach).toFixed(2)}px`);
                node.style.setProperty("--look-y", `${((dy / far) * reach).toFixed(2)}px`);
            });
        };
        window.addEventListener("pointermove", move, { passive: true });
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("pointermove", move);
        };
    }, [look]);
    const [x, y] = look === "pointer" ? LOOK.ahead : state === "thinking" && look === "ahead" ? LOOK.up : LOOK[look];
    return (_jsx("svg", { ref: el, className: cx("nv-character", className), width: size, height: size, viewBox: "-79 -157 158 158", "data-kind": kind, "data-state": state, "data-colored": color ? "" : undefined, focusable: "false", style: { "--look-x": `${x}px`, "--look-y": `${y}px`, ...(color ? { "--body": color, "--door": `color-mix(in oklab, ${color} 18%, white)` } : {}) }, ...named(label && state !== "idle" ? `${label}, ${state}` : label), children: _jsx(NeevCharacterArt, { kind: kind, mood: mood }) }));
}
