"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useIsoLayoutEffect } from "../lib/hooks.ts";
import { Icon } from "../lib/icons.tsx";

export type SortableListProps<T> = {
  items: T[];
  getKey: (item: T) => string;
  /** A short name for each item, used in instructions and announcements: “Moved Pune to position 2”. */
  getLabel: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  /** Called with the items in their new order. */
  onReorder: (items: T[]) => void;
  /** Names the list, like "Delivery stops". */
  label: string;
  className?: string;
};

function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
}

/** A list people put in order by dragging the handle, or with the keyboard: Space picks an item up,
 *  the arrow keys move it, Space drops it and Escape puts it back. Each move is announced. */
export function SortableList<T>({ items, getKey, getLabel, renderItem, onReorder, label, className }: SortableListProps<T>) {
  const tr = useLabels();
  const [grabbed, setGrabbed] = useState<{ key: string; from: number } | null>(null);
  const [drag, setDrag] = useState<{ key: string; over: number; dy: number } | null>(null);
  const [message, setMessage] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const howto = useId();
  const start = useRef<{ y: number; index: number; rects: DOMRect[] } | null>(null);

  const say = (text: string) => setMessage(text);
  // After a move, put focus back on the moved item's handle: moving a focused element in the page
  // can drop its focus.
  const [refocus, setRefocus] = useState<{ key: string } | null>(null);
  const focusHandle = (key: string) => setRefocus({ key });
  useIsoLayoutEffect(() => {
    if (!refocus) return;
    list.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(refocus.key)}"] .nv-sortable__handle`)?.focus();
  }, [refocus]);

  const shown = drag ? move(items, items.findIndex((i) => getKey(i) === drag.key), drag.over) : items;

  return (
    <div className={cx("nv-sortable", className)}>
      <p id={howto} className="nv-sr-only">
        {tr("Press Space to pick up an item, the arrow keys to move it, Space to drop it, or Escape to cancel.")}
      </p>
      <ol ref={list} aria-label={label} className="nv-sortable__list">
        {shown.map((item, index) => {
          const key = getKey(item);
          const isGrabbed = grabbed?.key === key || drag?.key === key;
          return (
            <li key={key} data-key={key} className="nv-sortable__item" data-grabbed={isGrabbed ? "" : undefined}>
              <button
                type="button"
                className="nv-sortable__handle"
                aria-label={tr("Reorder {item}", { item: getLabel(item) })}
                aria-describedby={howto}
                aria-pressed={grabbed?.key === key}
                onKeyDown={(e) => {
                  const i = items.findIndex((x) => getKey(x) === key);
                  if (e.key === " " || e.key === "Enter") {
                    e.preventDefault();
                    if (grabbed?.key === key) {
                      setGrabbed(null);
                      say(tr("Dropped {item} at position {position} of {count}.", { item: getLabel(item), position: i + 1, count: items.length }));
                    } else {
                      setGrabbed({ key, from: i });
                      say(tr("Picked up {item}, position {position} of {count}.", { item: getLabel(item), position: i + 1, count: items.length }));
                    }
                  } else if (grabbed?.key === key && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
                    e.preventDefault();
                    const to = e.key === "ArrowUp" ? i - 1 : i + 1;
                    if (to < 0 || to >= items.length) return;
                    onReorder(move(items, i, to));
                    say(tr("Moved {item} to position {position} of {count}.", { item: getLabel(item), position: to + 1, count: items.length }));
                    focusHandle(key);
                  } else if (grabbed?.key === key && (e.key === "Escape" || e.key === "Tab")) {
                    if (e.key === "Escape") e.preventDefault();
                    onReorder(move(items, i, grabbed.from));
                    setGrabbed(null);
                    say(tr("Cancelled. {item} is back at position {position}.", { item: getLabel(item), position: grabbed.from + 1 }));
                    focusHandle(key);
                  }
                }}
                onPointerDown={(e) => {
                  if (e.button !== 0) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const rects = Array.from(list.current?.children ?? []).map((el) => el.getBoundingClientRect());
                  start.current = { y: e.clientY, index, rects };
                  setDrag({ key, over: index, dy: 0 });
                }}
                onPointerMove={(e) => {
                  const s = start.current;
                  if (!s || !drag) return;
                  const dy = e.clientY - s.y;
                  const centre = s.rects[s.index].top + s.rects[s.index].height / 2 + dy;
                  // Its new place is the number of other items whose middle is above its middle.
                  const over = s.rects.filter((r, j) => j !== s.index && r.top + r.height / 2 < centre).length;
                  setDrag({ key, over, dy });
                }}
                onPointerUp={() => {
                  if (drag && start.current) {
                    const from = start.current.index;
                    if (drag.over !== from) {
                      onReorder(move(items, from, drag.over));
                      say(tr("Moved {item} to position {position} of {count}.", { item: getLabel(item), position: drag.over + 1, count: items.length }));
                    }
                  }
                  start.current = null;
                  setDrag(null);
                }}
                onPointerCancel={() => {
                  start.current = null;
                  setDrag(null);
                }}
              >
                <Icon name="grip" />
              </button>
              <div className="nv-sortable__content">{renderItem(item)}</div>
            </li>
          );
        })}
      </ol>
      <p className="nv-sr-only" aria-live="assertive">
        {message}
      </p>
    </div>
  );
}
