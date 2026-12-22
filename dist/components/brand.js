import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { cx } from "../lib/cx.js";
const ARCH = "M-60 0V-72A60 60 0 0 1 60 -72V0Z";
const DOOR = "M-17 0V-23A17 17 0 0 1 17 -23V0Z";
const EE = "M-5.834 -78.2A19.0 19.0 0 1 0 -7.206 -74.02H-22.93A2.09 2.09 0 0 1 -22.93 -78.2ZM-33.19 -83.9A8.74 8.74 0 0 1 -15.71 -83.9ZM43.066 -78.2A19.0 19.0 0 1 0 41.694 -74.02H25.97A2.09 2.09 0 0 1 25.97 -78.2ZM15.71 -83.9A8.74 8.74 0 0 1 33.19 -83.9Z";
export const named = (label) => (label ? { role: "img", "aria-label": label } : { "aria-hidden": true });
/** Inside the black tile: the arch in white. Below 44px the eyes are dots, because the letters
 *  would blur. */
export function NeevIconArt({ detailed }) {
    return (_jsxs("g", { transform: detailed ? "translate(85 147) scale(.88)" : "translate(85 150)", children: [_jsx("path", { d: detailed ? ARCH + EE : ARCH, fill: "#fff", fillRule: "evenodd" }), _jsx("path", { d: DOOR, fill: "#b6a2fa" }), !detailed && (_jsxs("g", { fill: "#121214", children: [_jsx("circle", { cx: "-24.45", cy: "-82", r: "19" }), _jsx("circle", { cx: "24.45", cy: "-82", r: "19" })] }))] }));
}
/** The app icon: the arch on its black tile. The same in light and dark. */
export function NeevIcon({ size = 28, label, className }) {
    return (_jsxs("svg", { className: cx("nv-neev-icon", className), width: size, height: size, viewBox: "0 0 170 170", focusable: "false", ...named(label), children: [_jsx("rect", { width: "170", height: "170", rx: "46", fill: "#121214" }), _jsx(NeevIconArt, { detailed: size >= 44 })] }));
}
/** The mark without its tile, for a moment with room around it, like a sign-in page. It takes the
 *  colour of the text around it, and the eyes turn with the theme. Use 40px or more. */
export function NeevMark({ size = 56, label, className }) {
    return (_jsxs("svg", { className: cx("nv-neev-mark", className), width: (size * 120) / 132, height: size, viewBox: "-60 -132 120 132", focusable: "false", ...named(label), children: [_jsx("path", { d: ARCH, fill: "currentColor" }), _jsx("path", { d: EE, fill: "var(--nv-fill-ink, #fff)", fillRule: "evenodd" }), _jsx("path", { d: DOOR, fill: "#b6a2fa" })] }));
}
/** The name, drawn. It takes the colour of the text around it. */
export function NeevWordmark({ size = 16, label = "Neev", className }) {
    return (_jsxs("svg", { className: cx("nv-neev-wordmark", className), width: Math.round(size * 4.0816 * 10) / 10, height: size, viewBox: "0 0 408.16 100", fill: "currentColor", focusable: "false", role: "img", "aria-label": label, children: [_jsx("path", { d: "M0 100V45.41A45.41 45.41 0 0 1 90.82 45.41V100H60.55V59A15.14 15.14 0 0 0 30.27 59V100Z" }), [146.94, 252.89].map((x) => (_jsx("path", { transform: `translate(${x} 50)`, d: "M48.99 10A50 50 0 1 0 45.38 21H4A5.5 5.5 0 0 1 4 10ZM-23 -5A23 23 0 0 1 23 -5Z" }, x))), _jsx("path", { d: "M308.16 0H340.82L358.33 54.6L375.6 0H408.16L373.47 100H343.2Z" })] }));
}
/* ---------- Characters ---------- */
export const NEEV_CHARACTERS = ["round", "pointed", "cusped", "stepped"];
const BODY = {
    round: _jsx("path", { d: ARCH }),
    pointed: _jsx("path", { d: "M-60 0V-69.91C-60 -95.89 -51.03 -111.15 -31.78 -123.9C-18.2 -132.25 -6.02 -141.72 0 -153.95C6.02 -141.72 18.2 -132.25 31.78 -123.9C51.03 -111.15 60 -95.89 60 -69.91V0Z" }),
    cusped: (_jsxs(_Fragment, { children: [_jsx("path", { d: "M-60 0V-77.5H60V0Z" }), _jsx("circle", { cy: "-72", r: "55.55" }), _jsx("ellipse", { cy: "-54.58", rx: "18.72", ry: "11.78", transform: "translate(0 -72) rotate(0)" }), _jsx("ellipse", { cy: "-54.65", rx: "18.74", ry: "12.93", transform: "translate(0 -72) rotate(37.57)" }), _jsx("ellipse", { cy: "-54.65", rx: "18.74", ry: "12.93", transform: "translate(0 -72) rotate(-37.57)" }), _jsx("ellipse", { cy: "-55.48", rx: "17.41", ry: "12.97", transform: "translate(0 -72) rotate(68.73)" }), _jsx("ellipse", { cy: "-55.48", rx: "17.41", ry: "12.97", transform: "translate(0 -72) rotate(-68.73)" })] })),
    stepped: _jsx("path", { d: "M-60 0V-97.5Q-60 -102.9 -54.6 -102.9H-48.4Q-43 -102.9 -43 -108.3V-119.5Q-43 -124.9 -37.6 -124.9H-27.4Q-22 -124.9 -22 -130.3V-140.5Q-22 -145.9 -16.6 -145.9H16.6Q22 -145.9 22 -140.5V-130.3Q22 -124.9 27.4 -124.9H37.6Q43 -124.9 43 -119.5V-108.3Q43 -102.9 48.4 -102.9H54.6Q60 -102.9 60 -97.5V0Z" }),
};
/** A character on the brand grid, to place in a drawing of your own. NeevCharacter wraps it. */
export function NeevCharacterArt({ kind = "round", mood = "calm" }) {
    const open = mood !== "happy" && mood !== "asleep";
    return (_jsxs("g", { className: "nv-character__art", "data-kind": kind, "data-mood": mood, children: [_jsx("g", { className: "nv-character__body", children: BODY[kind] }), _jsx("path", { className: "nv-character__door", d: DOOR }), [-24.45, 24.45].map((x) => (_jsx("g", { transform: `translate(${x} -82)`, children: open ? (_jsxs("g", { className: "nv-character__eye", children: [_jsx("circle", { className: "nv-character__white", r: mood === "surprised" ? 20.5 : 19 }), _jsx("circle", { className: "nv-character__pupil", r: mood === "surprised" ? 7.5 : 9.9 }), mood === "focused" && _jsx("path", { className: "nv-character__lid", d: "M-20.5 -20.5H20.5V-6H-20.5Z" })] })) : (_jsx("path", { className: "nv-character__shut", d: mood === "happy" ? "M-16 4Q0 -14 16 4" : "M-16 0Q0 7 16 0" })) }, x)))] }));
}
