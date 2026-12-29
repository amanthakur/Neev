"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { useIsoLayoutEffect } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
function move(list, from, to) {
    const next = [...list];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    return next;
}
/** A list people put in order by dragging the handle, or with the keyboard: Space picks an item up,
 *  the arrow keys move it, Space drops it and Escape puts it back. Each move is announced. */
export function SortableList({ items, getKey, getLabel, renderItem, onReorder, label, className }) {
    const tr = useLabels();
    const [grabbed, setGrabbed] = useState(null);
    const [drag, setDrag] = useState(null);
    const [message, setMessage] = useState("");
    const list = useRef(null);
    const howto = useId();
    const start = useRef(null);
    const say = (text) => setMessage(text);
    // After a move, put focus back on the moved item's handle: moving a focused element in the page
    // can drop its focus.
    const [refocus, setRefocus] = useState(null);
    const focusHandle = (key) => setRefocus({ key });
    useIsoLayoutEffect(() => {
        if (!refocus)
            return;
        list.current?.querySelector(`[data-key="${CSS.escape(refocus.key)}"] .nv-sortable__handle`)?.focus();
    }, [refocus]);
    const shown = drag ? move(items, items.findIndex((i) => getKey(i) === drag.key), drag.over) : items;
    return (_jsxs("div", { className: cx("nv-sortable", className), children: [_jsx("p", { id: howto, className: "nv-sr-only", children: tr("Press Space to pick up an item, the arrow keys to move it, Space to drop it, or Escape to cancel.") }), _jsx("ol", { ref: list, "aria-label": label, className: "nv-sortable__list", children: shown.map((item, index) => {
                    const key = getKey(item);
                    const isGrabbed = grabbed?.key === key || drag?.key === key;
                    return (_jsxs("li", { "data-key": key, className: "nv-sortable__item", "data-grabbed": isGrabbed ? "" : undefined, children: [_jsx("button", { type: "button", className: "nv-sortable__handle", "aria-label": tr("Reorder {item}", { item: getLabel(item) }), "aria-describedby": howto, "aria-pressed": grabbed?.key === key, onKeyDown: (e) => {
                                    const i = items.findIndex((x) => getKey(x) === key);
                                    if (e.key === " " || e.key === "Enter") {
                                        e.preventDefault();
                                        if (grabbed?.key === key) {
                                            setGrabbed(null);
                                            say(tr("Dropped {item} at position {position} of {count}.", { item: getLabel(item), position: i + 1, count: items.length }));
                                        }
                                        else {
                                            setGrabbed({ key, from: i });
                                            say(tr("Picked up {item}, position {position} of {count}.", { item: getLabel(item), position: i + 1, count: items.length }));
                                        }
                                    }
                                    else if (grabbed?.key === key && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
                                        e.preventDefault();
                                        const to = e.key === "ArrowUp" ? i - 1 : i + 1;
                                        if (to < 0 || to >= items.length)
                                            return;
                                        onReorder(move(items, i, to));
                                        say(tr("Moved {item} to position {position} of {count}.", { item: getLabel(item), position: to + 1, count: items.length }));
                                        focusHandle(key);
                                    }
                                    else if (grabbed?.key === key && (e.key === "Escape" || e.key === "Tab")) {
                                        if (e.key === "Escape")
                                            e.preventDefault();
                                        onReorder(move(items, i, grabbed.from));
                                        setGrabbed(null);
                                        say(tr("Cancelled. {item} is back at position {position}.", { item: getLabel(item), position: grabbed.from + 1 }));
                                        focusHandle(key);
                                    }
                                }, onPointerDown: (e) => {
                                    if (e.button !== 0)
                                        return;
                                    e.currentTarget.setPointerCapture(e.pointerId);
                                    const rects = Array.from(list.current?.children ?? []).map((el) => el.getBoundingClientRect());
                                    start.current = { y: e.clientY, index, rects };
                                    setDrag({ key, over: index, dy: 0 });
                                }, onPointerMove: (e) => {
                                    const s = start.current;
                                    if (!s || !drag)
                                        return;
                                    const dy = e.clientY - s.y;
                                    const centre = s.rects[s.index].top + s.rects[s.index].height / 2 + dy;
                                    // Its new place is the number of other items whose middle is above its middle.
                                    const over = s.rects.filter((r, j) => j !== s.index && r.top + r.height / 2 < centre).length;
                                    setDrag({ key, over, dy });
                                }, onPointerUp: () => {
                                    if (drag && start.current) {
                                        const from = start.current.index;
                                        if (drag.over !== from) {
                                            onReorder(move(items, from, drag.over));
                                            say(tr("Moved {item} to position {position} of {count}.", { item: getLabel(item), position: drag.over + 1, count: items.length }));
                                        }
                                    }
                                    start.current = null;
                                    setDrag(null);
                                }, onPointerCancel: () => {
                                    start.current = null;
                                    setDrag(null);
                                }, children: _jsx(Icon, { name: "grip" }) }), _jsx("div", { className: "nv-sortable__content", children: renderItem(item) })] }, key));
                }) }), _jsx("p", { className: "nv-sr-only", "aria-live": "assertive", children: message })] }));
}
