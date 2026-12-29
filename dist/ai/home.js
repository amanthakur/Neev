"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId, useMemo, useRef, useState } from "react";
import { Button } from "../components/button.js";
import { Checkbox } from "../components/choice.js";
import { SearchField } from "../components/controls.js";
import { AvatarGroup } from "../components/images.js";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { useIsoLayoutEffect } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
import { reducedMotion, useHeightMotion } from "../lib/motion.js";
const GLIDE = "cubic-bezier(0.23, 1, 0.32, 1)";
/** Children with data-order-key glide to their new places when `order` changes. It measures inside
 *  the list, so scrolling the page never sets it off. */
function useOrderMotion(order, skip) {
    const ref = useRef(null);
    const was = useRef(new Map());
    useIsoLayoutEffect(() => {
        const next = new Map();
        ref.current?.querySelectorAll(":scope > [data-order-key]").forEach((el) => {
            const key = el.dataset.orderKey;
            const to = { x: el.offsetLeft, y: el.offsetTop };
            const from = was.current.get(key);
            next.set(key, to);
            if (!from || key === skip || reducedMotion() || typeof el.animate !== "function")
                return;
            if (from.x === to.x && from.y === to.y)
                return;
            el.animate([{ translate: `${from.x - to.x}px ${from.y - to.y}px` }, { translate: "0 0" }], { duration: 420, easing: GLIDE });
        });
        was.current = next;
    }, [order, skip]);
    return ref;
}
const moveTo = (ids, id, to) => {
    const next = ids.filter((x) => x !== id);
    next.splice(to, 0, id);
    return next;
};
/** Cards people put in the order they like. A card lifts and tilts when it is dragged by its handle,
 *  and the others make room. From the keyboard: Space picks a card up, the arrow keys move it, Space
 *  puts it down and Escape puts it back. */
export function CardBoard({ cards, onReorder, label, className }) {
    const tr = useLabels();
    const howto = useId();
    const ids = cards.map((c) => c.id);
    const [held, setHeld] = useState(null);
    const [said, setSaid] = useState("");
    const drag = useRef(null);
    const latest = useRef(ids);
    const board = useOrderMotion(ids.join("|"), held?.by === "pointer" ? held.id : null);
    const nameOf = (id) => cards.find((c) => c.id === id)?.label ?? tr("Card");
    /* Keeps the card under the pointer, wherever the grid has put its place. */
    const follow = () => {
        const d = drag.current;
        const root = board.current;
        if (!d || !root)
            return;
        const r = root.getBoundingClientRect();
        d.el.style.translate = `${d.x - r.left - d.dx - d.el.offsetLeft}px ${d.y - r.top - d.dy - d.el.offsetTop}px`;
    };
    const key = ids.join("|");
    useIsoLayoutEffect(() => {
        latest.current = key.split("|");
        follow();
    }, [key]);
    const start = (e, id) => {
        if (e.button !== 0)
            return;
        const el = e.currentTarget.closest("li");
        const r = board.current.getBoundingClientRect();
        drag.current = { el, dx: e.clientX - r.left - el.offsetLeft, dy: e.clientY - r.top - el.offsetTop, x: e.clientX, y: e.clientY, over: null };
        setHeld({ id, from: latest.current, by: "pointer" });
        // On the window, not the handle: the card moves in the page, and a moved element loses its pointer.
        const onMove = (m) => {
            const d = drag.current;
            const root = board.current;
            if (!d || !root)
                return;
            d.x = m.clientX;
            d.y = m.clientY;
            follow();
            const b = root.getBoundingClientRect();
            const x = m.clientX - b.left;
            const y = m.clientY - b.top;
            const hit = [...root.children].find((c) => {
                const h = c;
                return h !== d.el && x > h.offsetLeft && x < h.offsetLeft + h.offsetWidth && y > h.offsetTop && y < h.offsetTop + h.offsetHeight;
            });
            const over = hit?.dataset.orderKey ?? null;
            // One swap for each card entered, so cards of different sizes don't trade places back and forth.
            if (over !== d.over) {
                d.over = over;
                if (over)
                    onReorder(moveTo(latest.current, id, latest.current.indexOf(over)));
            }
        };
        const onEnd = (up) => {
            if (up instanceof KeyboardEvent_ && up.key !== "Escape")
                return;
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onEnd);
            window.removeEventListener("pointercancel", onEnd);
            window.removeEventListener("keydown", onEnd);
            const d = drag.current;
            drag.current = null;
            if (d) {
                const from = d.el.style.translate;
                d.el.style.translate = "";
                if (from && !reducedMotion() && typeof d.el.animate === "function")
                    d.el.animate([{ translate: from, zIndex: 2 }, { translate: "0px 0px", zIndex: 2 }], { duration: 480, easing: getComputedStyle(d.el).getPropertyValue("--nv-spring-soft") || GLIDE });
            }
            if (up instanceof KeyboardEvent_)
                onReorder(before);
            else
                setSaid(tr("{card} is now {position} of {count}.", { card: nameOf(id), position: latest.current.indexOf(id) + 1, count: latest.current.length }));
            setHeld(null);
        };
        const KeyboardEvent_ = window.KeyboardEvent;
        const before = latest.current;
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onEnd);
        window.addEventListener("pointercancel", onEnd);
        window.addEventListener("keydown", onEnd);
    };
    /* Moving a focused element can drop its focus, so it is given back. */
    const [refocus, setRefocus] = useState(null);
    useIsoLayoutEffect(() => {
        if (refocus)
            board.current?.querySelector(`:scope > [data-order-key="${CSS.escape(refocus.id)}"] > .nv-board__grip`)?.focus();
    }, [refocus]);
    const onKeyDown = (e, id) => {
        const at = ids.indexOf(id);
        const holding = held?.by === "keys" && held.id === id;
        if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            setHeld(holding ? null : { id, from: ids, by: "keys" });
            setSaid(holding ? tr("Put down {card}, {position} of {count}.", { card: nameOf(id), position: at + 1, count: ids.length }) : tr("Picked up {card}, {position} of {count}.", { card: nameOf(id), position: at + 1, count: ids.length }));
        }
        else if (holding && /^Arrow/.test(e.key)) {
            e.preventDefault();
            const to = at + (e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 1);
            if (to < 0 || to >= ids.length)
                return;
            onReorder(moveTo(ids, id, to));
            setSaid(tr("{card} is now {position} of {count}.", { card: nameOf(id), position: to + 1, count: ids.length }));
            setRefocus({ id });
        }
        else if (holding && e.key === "Escape") {
            e.preventDefault();
            onReorder(held.from);
            setHeld(null);
            setSaid(tr("Cancelled. {card} is back where it was.", { card: nameOf(id) }));
            setRefocus({ id });
        }
    };
    return (_jsxs("div", { className: cx("nv-board", className), "data-holding": held ? "" : undefined, children: [_jsx("p", { id: howto, className: "nv-sr-only", children: tr("Press Space to pick up a card, the arrow keys to move it, Space to put it down, or Escape to cancel.") }), _jsx("ul", { ref: board, "aria-label": label, className: "nv-board__cards", children: cards.map((c) => (_jsxs("li", { "data-order-key": c.id, "data-wide": c.wide || undefined, "data-held": held?.id === c.id ? held.by : undefined, className: "nv-board__card", children: [c.content, _jsx("button", { type: "button", className: "nv-board__grip", "aria-label": tr("Move {label}", { label: c.label }), "aria-describedby": howto, "aria-pressed": held?.id === c.id, onPointerDown: (e) => start(e, c.id), onKeyDown: (e) => onKeyDown(e, c.id), onBlur: () => held?.by === "keys" && !refocus && setHeld(null), children: _jsx(Icon, { name: "grip" }) })] }, c.id))) }), _jsx("p", { className: "nv-sr-only", "aria-live": "assertive", children: said })] }));
}
/** The files somebody was in last, so they can carry on. */
export function RecentFiles({ files, title: titleProp, headingLevel = 2, className }) {
    const tr = useLabels();
    const title = titleProp === undefined ? tr("Pick up where you left off") : titleProp;
    const H = `h${headingLevel}`;
    return (_jsxs("section", { className: cx("nv-homecard", className), "aria-label": title, children: [_jsx(H, { className: "nv-homecard__title", children: title }), _jsx("ul", { className: "nv-recent", children: files.map((f) => {
                    const inner = (_jsxs(_Fragment, { children: [_jsx(Icon, { name: f.icon ?? "doc" }), _jsx("span", { className: "nv-recent__name", children: f.name }), _jsx("span", { className: "nv-recent__when", children: f.when })] }));
                    return (_jsx("li", { children: f.href ? (_jsx("a", { className: "nv-recent__file", href: f.href, children: inner })) : (_jsx("button", { type: "button", className: "nv-recent__file", onClick: f.onSelect, children: inner })) }, f.id));
                }) })] }));
}
/** The last call, one press away from its summary. The card opens to show it. */
export function CallCard({ name, when, people, title: titleProp, headingLevel = 2, onSummarise, summarising, summary, className }) {
    const tr = useLabels();
    const title = titleProp === undefined ? tr("Your last call") : titleProp;
    const H = `h${headingLevel}`;
    const fold = useHeightMotion(!!summary);
    return (_jsxs("section", { className: cx("nv-homecard", className), "aria-label": title, children: [_jsx(H, { className: "nv-homecard__title", children: title }), _jsxs("div", { className: "nv-call", children: [_jsx(AvatarGroup, { people: people, max: 3, label: tr("On the call") }), _jsxs("p", { children: [_jsx("strong", { children: name }), _jsx("span", { children: when })] })] }), _jsx("div", { ref: fold, className: "nv-call__more", "aria-live": "polite", children: summary ? (_jsx("div", { className: "nv-call__summary", children: summary })) : (onSummarise && (_jsx(Button, { size: "sm", className: "nv-homecard__pill", loading: summarising, onClick: onSummarise, children: summarising ? tr("Reading the call") : tr("Summarise the call") }))) })] }));
}
/** Something the AI could start on, with the reason it came up. */
export function SuggestedTask({ task, reason, onStart, className }) {
    return (_jsxs("button", { type: "button", className: cx("nv-homecard", "nv-suggest", className), onClick: onStart, children: [_jsx("span", { className: "nv-suggest__reason", children: reason }), _jsx("strong", { children: task }), _jsx(Icon, { name: "arrow-right" })] }));
}
/** A list of tasks to search and tick off, that the AI can put in order. It says how it chose, and
 *  one press puts the old order back. */
export function TaskPanel({ tasks, onDoneChange, title: titleProp, headingLevel = 2, onArrange, arranging, arranged, onUndoArrange, limit, className }) {
    const tr = useLabels();
    const title = titleProp === undefined ? tr("Tasks") : titleProp;
    const H = `h${headingLevel}`;
    const [query, setQuery] = useState("");
    const [searching, setSearching] = useState(false);
    const [all, setAll] = useState(false);
    const root = useRef(null);
    const q = query.trim().toLowerCase();
    const found = useMemo(() => tasks.filter((t) => `${t.title} ${t.who ?? ""} ${t.due ?? ""}`.toLowerCase().includes(q)), [tasks, q]);
    const cut = limit !== undefined && !all && !q && found.length > limit;
    const shown = cut ? found.slice(0, limit) : found;
    const list = useOrderMotion(shown.map((t) => t.id).join("|"));
    const open = tasks.filter((t) => !t.done).length;
    const fold = useHeightMotion(!!arranged);
    const focusIn = (what) => requestAnimationFrame(() => root.current?.querySelector(what)?.focus());
    const closeSearch = () => {
        setSearching(false);
        setQuery("");
    };
    return (_jsxs("section", { ref: root, className: cx("nv-homecard", "nv-taskpanel", className), "aria-label": title, children: [_jsxs("header", { children: [_jsxs(H, { className: "nv-homecard__title", children: [title, " ", _jsx("span", { className: "nv-taskpanel__count", children: open }), _jsxs("span", { className: "nv-sr-only", children: [" ", tr("to do")] })] }), _jsxs("div", { className: "nv-taskpanel__tools", children: [searching ? (_jsx("div", { className: "nv-taskpanel__search", onKeyDown: (e) => {
                                    if (e.key !== "Escape")
                                        return;
                                    e.stopPropagation();
                                    closeSearch();
                                    focusIn(".nv-taskpanel__find");
                                }, onBlur: (e) => !query && !e.currentTarget.contains(e.relatedTarget) && closeSearch(), children: _jsx(SearchField, { size: "sm", label: tr("Search {title}", { title: title.toLowerCase() }), placeholder: tr("Name, person or day"), value: query, onChange: setQuery }) })) : (_jsx(Button, { size: "sm", icon: "search", className: "nv-homecard__pill nv-taskpanel__find", onClick: () => (setSearching(true), focusIn(".nv-taskpanel__search input")), children: tr("Search") })), onArrange && (_jsx(Button, { size: "sm", className: "nv-homecard__pill", loading: arranging, onClick: onArrange, children: arranging ? tr("Putting in order") : tr("Put in order for me") }))] })] }), _jsx("div", { ref: fold, "aria-live": "polite", children: arranged && (_jsxs("p", { className: "nv-taskpanel__why", children: [_jsx("span", { children: arranged }), onUndoArrange && (_jsx(Button, { size: "xs", variant: "ghost", icon: "undo", onClick: onUndoArrange, children: tr("Undo") }))] })) }), shown.length ? (_jsx("ul", { ref: list, className: "nv-taskpanel__list", children: shown.map((t, i) => (_jsxs("li", { "data-order-key": t.id, "data-done": t.done || undefined, style: { "--i": i }, children: [_jsx(Checkbox, { label: _jsx("span", { className: "nv-taskpanel__title", children: t.title }), checked: !!t.done, onChange: (e) => onDoneChange(t.id, e.target.checked) }), t.who && _jsx("span", { className: "nv-taskpanel__who", children: t.who }), t.due && (_jsx("span", { className: "nv-taskpanel__due", "data-urgent": (t.urgent && !t.done) || undefined, children: t.due }))] }, t.id))) })) : (_jsx("p", { className: "nv-taskpanel__none", children: q ? tr("No task matches “{query}”.", { query: query.trim() }) : tr("Nothing to do.") })), limit !== undefined && !q && found.length > limit && (_jsx("button", { type: "button", className: "nv-taskpanel__all", "aria-expanded": all, onClick: () => setAll(!all), children: all ? tr("Show fewer") : tr("Show all {count}", { count: found.length }) }))] }));
}
