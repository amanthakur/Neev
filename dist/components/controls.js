"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Children, useEffect, useId, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { arrowKey, isRtl, useControllable } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
import { KeybindingHint } from "./bits.js";
import { Button } from "./button.js";
import { Popup } from "./overlays.js";
/** The ✕ that closes a panel, dialog or message, with a name screen readers can say. */
export function CloseButton({ onClick, label: labelProp, size = "sm", className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Close") : labelProp;
    const s = (size === "md" ? "icon" : `icon-${size}`);
    return _jsx(Button, { variant: "ghost", size: s, icon: "close", "aria-label": label, className: cx("nv-close", className), onClick: onClick });
}
const matches = (e, keys) => {
    const parts = keys.toLowerCase().split("+");
    const key = parts[parts.length - 1];
    const mod = parts.includes("mod");
    if (mod !== (e.metaKey || e.ctrlKey))
        return false;
    return e.key.toLowerCase() === key;
};
/** A search box with a clear button, an optional keyboard shortcut, and a loading state. Escape
 *  clears it. */
export function SearchField({ value, onChange, onSubmit, label, placeholder: placeholderProp, shortcut, loading, size, className }) {
    const tr = useLabels();
    const placeholder = placeholderProp === undefined ? tr("Search") : placeholderProp;
    const input = useRef(null);
    useEffect(() => {
        if (!shortcut)
            return;
        const onKey = (e) => {
            const t = e.target;
            const typing = t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName));
            if (matches(e, shortcut) && (!typing || shortcut.toLowerCase().includes("mod"))) {
                e.preventDefault();
                input.current?.focus();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [shortcut]);
    return (_jsxs("div", { className: cx("nv-search", "nv-field-wrap", className), "data-size": size, role: "search", children: [_jsx(Icon, { name: loading ? "loader" : "search", className: loading ? "nv-spin" : undefined }), _jsx("input", { ref: input, type: "search", className: "nv-field", "aria-label": label, placeholder: placeholder, value: value, "aria-busy": loading || undefined, onChange: (e) => onChange(e.target.value), onKeyDown: (e) => {
                    if (e.key === "Enter")
                        onSubmit?.(value);
                    if (e.key === "Escape" && value) {
                        e.preventDefault();
                        onChange("");
                    }
                } }), value ? (_jsx("button", { type: "button", className: "nv-search__clear", "aria-label": tr("Clear search"), onClick: () => {
                    onChange("");
                    input.current?.focus();
                }, children: _jsx(Icon, { name: "close" }) })) : (shortcut && _jsx(KeybindingHint, { keys: shortcut, size: "sm", className: "nv-search__hint" }))] }));
}
const clamp = (n, min, max) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
const decimals = (n) => (String(n).split(".")[1] ?? "").length;
/** A number with − and + buttons. Arrow keys step, Page Up and Down step by ten, Home and End jump to
 *  the limits. People can also type the number. */
export function NumberField({ value, defaultValue = null, onValueChange, min, max, step = 1, unit, size, disabled, invalid, className, ...aria }) {
    const tr = useLabels();
    const [current, setCurrent] = useControllable(value, defaultValue, onValueChange);
    const [text, setText] = useState(null);
    const shown = text ?? (current === null ? "" : String(current));
    const round = (n) => Number(n.toFixed(Math.max(decimals(step), decimals(min ?? 0))));
    const by = (n) => setCurrent(round(clamp((current ?? min ?? 0) + n, min, max)));
    const commit = () => {
        if (text === null)
            return;
        const n = Number(text.replace(/,/g, ""));
        setCurrent(text.trim() === "" || Number.isNaN(n) ? null : round(clamp(n, min, max)));
        setText(null);
    };
    const onKeyDown = (e) => {
        const keys = {
            ArrowUp: () => by(step),
            ArrowDown: () => by(-step),
            PageUp: () => by(step * 10),
            PageDown: () => by(-step * 10),
            ...(min !== undefined ? { Home: () => setCurrent(min) } : {}),
            ...(max !== undefined ? { End: () => setCurrent(max) } : {}),
        };
        if (keys[e.key]) {
            e.preventDefault();
            commit();
            keys[e.key]();
        }
        else if (e.key === "Enter")
            commit();
    };
    return (_jsxs("div", { className: cx("nv-number", className), "data-size": size, "data-invalid": invalid ? "" : undefined, "data-disabled": disabled ? "" : undefined, children: [_jsx("button", { type: "button", tabIndex: -1, "aria-label": tr("Decrease"), disabled: disabled || (min !== undefined && (current ?? min) <= min), onClick: () => by(-step), children: _jsx(Icon, { name: "minus" }) }), _jsx("input", { type: "text", inputMode: step % 1 === 0 && (min ?? 0) % 1 === 0 ? "numeric" : "decimal", role: "spinbutton", "aria-valuenow": current ?? undefined, "aria-valuemin": min, "aria-valuemax": max, "aria-valuetext": current === null ? tr("Empty") : `${current}${unit ? ` ${unit}` : ""}`, "aria-invalid": invalid || undefined, value: shown, disabled: disabled, onChange: (e) => setText(e.target.value), onBlur: commit, onKeyDown: onKeyDown, ...aria }), unit && (_jsx("span", { className: "nv-number__unit", "aria-hidden": "true", children: unit })), _jsx("button", { type: "button", tabIndex: -1, "aria-label": tr("Increase"), disabled: disabled || (max !== undefined && (current ?? -Infinity) >= max), onClick: () => by(step), children: _jsx(Icon, { name: "plus" }) })] }));
}
/** A measurement inside a known range, like storage used or a password's strength. For the progress of
 *  a task, use ProgressBar. */
export function Meter({ label, value, min = 0, max = 100, low, high, goodWhen = "high", valueText, className }) {
    const share = (clamp(value, min, max) - min) / (max - min || 1);
    const zone = low !== undefined && value < low ? "low" : high !== undefined && value > high ? "high" : "mid";
    const tone = zone === "mid" ? (low === undefined && high === undefined ? "neutral" : "warning") : (zone === "high") === (goodWhen === "high") ? "good" : "bad";
    const text = valueText ?? `${Math.round(share * 100)}%`;
    return (_jsxs("div", { className: cx("nv-meter", className), "data-tone": tone, children: [_jsxs("div", { className: "nv-meter__top", "aria-hidden": "true", children: [_jsx("span", { children: label }), _jsx("span", { className: "nv-meter__value", children: text })] }), _jsx("div", { className: "nv-meter__bar", role: "meter", "aria-label": label, "aria-valuemin": min, "aria-valuemax": max, "aria-valuenow": value, "aria-valuetext": text, children: _jsx("span", { style: { width: `${share * 100}%` } }) })] }));
}
/** Small toggles in a row, for filters and quick choices. A chosen chip shows a tick, so the state
 *  isn't shown by colour alone. */
export function ChipGroup({ options, label, value, defaultValue = [], onValueChange, multiple = true, className }) {
    const [on, setOn] = useControllable(value, defaultValue, onValueChange);
    const toggle = (v) => setOn(on.includes(v) ? on.filter((x) => x !== v) : multiple ? [...on, v] : [v]);
    return (_jsx("div", { role: "group", "aria-label": label, className: cx("nv-chips", className), children: options.map((o) => {
            const pressed = on.includes(o.value);
            return (_jsxs("button", { type: "button", className: "nv-chip", "aria-pressed": pressed, onClick: () => toggle(o.value), children: [_jsx(Icon, { name: pressed ? "check" : o.icon ?? "plus" }), o.label, o.count !== undefined && _jsx("span", { className: "nv-chip__count", children: o.count.toLocaleString() })] }, o.value));
        }) }));
}
const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
const normal = (h) => {
    const m = h.trim().replace(/^#/, "");
    return `#${(m.length === 3 ? m.split("").map((c) => c + c).join("") : m).toLowerCase()}`;
};
/** A swatch that opens preset colours, a hex field and the system colour picker. */
export function ColorPicker({ value, onChange, label, swatches = [], className }) {
    const tr = useLabels();
    const id = useId();
    const [draft, setDraft] = useState(null);
    const bad = draft !== null && !HEX.test(draft);
    const list = swatches.map((s) => (typeof s === "string" ? { hex: normal(s), name: normal(s) } : { hex: normal(s.hex), name: s.name }));
    const named = list.find((s) => s.hex === normal(value))?.name;
    return (_jsx(Popup, { label: label, className: cx("nv-color", className), trigger: (p) => (_jsxs("button", { ...p, type: "button", className: "nv-color__trigger", children: [_jsx("span", { className: "nv-color__swatch", style: { "--c": value } }), _jsx("span", { className: "nv-color__value", children: named && named !== normal(value) ? `${named}, ${normal(value)}` : normal(value) }), _jsxs("span", { className: "nv-sr-only", children: [", ", label] }), _jsx(Icon, { name: "chevron-down" })] })), children: _jsxs("div", { className: "nv-color__panel", children: [list.length > 0 && (_jsx("div", { role: "radiogroup", "aria-label": tr("Preset colours"), className: "nv-color__grid", children: list.map((s) => (_jsx("button", { type: "button", role: "radio", "aria-checked": s.hex === normal(value), "aria-label": s.name, title: s.name, className: "nv-color__preset", style: { "--c": s.hex }, onClick: () => {
                            onChange(s.hex);
                            setDraft(null);
                        }, children: s.hex === normal(value) && _jsx(Icon, { name: "check" }) }, s.hex))) })), _jsxs("div", { className: "nv-color__custom", children: [_jsx("label", { htmlFor: `${id}-hex`, className: "nv-label", children: tr("Hex") }), _jsxs("div", { className: "nv-color__row", children: [_jsx("input", { id: `${id}-hex`, className: "nv-field", "data-size": "sm", value: draft ?? normal(value), "aria-invalid": bad || undefined, "aria-describedby": bad ? `${id}-err` : undefined, spellCheck: false, onChange: (e) => {
                                        setDraft(e.target.value);
                                        if (HEX.test(e.target.value))
                                            onChange(normal(e.target.value));
                                    }, onBlur: () => !bad && setDraft(null) }), _jsxs("label", { className: "nv-color__native", children: [_jsx("span", { className: "nv-sr-only", children: tr("More colours") }), _jsx("input", { type: "color", value: normal(value).length === 7 ? normal(value) : "#000000", onChange: (e) => onChange(e.target.value) }), _jsx(Icon, { name: "palette" })] })] }), bad && (_jsx("p", { id: `${id}-err`, className: "nv-color__err", children: tr("Use 3 or 6 hex digits, like #4f46e5.") }))] })] }) }));
}
/** Slides people move through with buttons, dots, swipe or the arrow keys. It never moves by itself,
 *  so nobody loses what they were reading. */
/** How far a slide is from the start edge of its track. */
function startOffset(slide, track) {
    const [s, t] = [slide.getBoundingClientRect(), track.getBoundingClientRect()];
    return isRtl(track) ? s.right - t.right : s.left - t.left;
}
export function Carousel({ children, label, perView = 1, className }) {
    const tr = useLabels();
    const slides = Children.toArray(children);
    const track = useRef(null);
    const [index, setIndex] = useState(0);
    const pages = Math.max(1, slides.length - perView + 1);
    const go = (i) => {
        const el = track.current;
        const target = el?.children[Math.max(0, Math.min(pages - 1, i))];
        if (!el || !target)
            return;
        const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollBy?.({ left: startOffset(target, el), behavior: reduce ? "auto" : "smooth" });
        setIndex(Math.max(0, Math.min(pages - 1, i)));
    };
    useEffect(() => {
        const el = track.current;
        if (!el)
            return;
        const onScroll = () => {
            const kids = [...el.children];
            let best = 0;
            kids.forEach((k, i) => {
                if (Math.abs(startOffset(k, el)) < Math.abs(startOffset(kids[best], el)))
                    best = i;
            });
            setIndex(Math.min(best, pages - 1));
        };
        el.addEventListener("scroll", onScroll, { passive: true });
        return () => el.removeEventListener("scroll", onScroll);
    }, [pages]);
    return (_jsxs("section", { className: cx("nv-carousel", className), "aria-roledescription": tr("carousel"), "aria-label": label, style: { "--per-view": perView }, onKeyDown: (e) => {
            const key = arrowKey(e);
            if (key === "ArrowRight")
                go(index + 1);
            if (key === "ArrowLeft")
                go(index - 1);
        }, children: [_jsxs("div", { className: "nv-carousel__controls", children: [_jsx(Button, { size: "icon-sm", icon: "chevron-left", "aria-label": tr("Previous slide"), disabled: index === 0, onClick: () => go(index - 1) }), _jsx(Button, { size: "icon-sm", icon: "chevron-right", "aria-label": tr("Next slide"), disabled: index >= pages - 1, onClick: () => go(index + 1) })] }), _jsx("div", { ref: track, className: "nv-carousel__track", tabIndex: 0, role: "group", "aria-label": tr("Slides, scroll sideways"), children: slides.map((s, i) => (_jsx("div", { className: "nv-carousel__slide", role: "group", "aria-roledescription": tr("slide"), "aria-label": tr("{position} of {count}", { position: i + 1, count: slides.length }), children: s }, i))) }), _jsx("span", { className: "nv-sr-only", role: "status", children: index > 0 ? tr("Slide {position} of {count}", { position: index + 1, count: slides.length }) : "" }), pages > 1 && (_jsx("div", { className: "nv-carousel__dots", children: Array.from({ length: pages }, (_, i) => (_jsx("button", { type: "button", "aria-label": tr("Go to slide {position}", { position: i + 1 }), "aria-current": i === index || undefined, onClick: () => go(i) }, i))) }))] }));
}
