"use client";

import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { arrowKey, useControllable, useIsoLayoutEffect } from "../lib/hooks.ts";
import { Icon } from "../lib/icons.tsx";

export type TreeColumn<T> = {
  key: string;
  header: ReactNode;
  cell: (item: T) => ReactNode;
  /** A CSS width, like "8rem" or "30%". */
  width?: string;
  align?: "start" | "end";
};

export type TableTreeProps<T> = {
  columns: TreeColumn<T>[];
  items: T[];
  getKey: (item: T) => string;
  getChildren: (item: T) => T[] | undefined;
  /** Names the tree, like "Product categories". */
  label: string;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (keys: string[]) => void;
  className?: string;
};

type Flat<T> = { item: T; key: string; level: number; size: number; pos: number; parent?: string; hasChildren: boolean };

/** A table whose rows hold rows: categories and their products, a folder of documents, an order and
 *  its items. The first column expands and collapses. Keyboard: arrows move between rows, Right
 *  opens or goes into a row, Left closes it or goes to its parent, Home and End to the ends. */
export function TableTree<T>({ columns, items, getKey, getChildren, label, expanded, defaultExpanded = [], onExpandedChange, className }: TableTreeProps<T>) {
  const tr = useLabels();
  const [open, setOpen] = useControllable<string[]>(expanded, defaultExpanded, onExpandedChange);
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const openSet = useMemo(() => new Set(open), [open]);

  const rows = useMemo(() => {
    const out: Flat<T>[] = [];
    const walk = (list: T[], level: number, parent?: string) => {
      list.forEach((item, i) => {
        const key = getKey(item);
        const kids = getChildren(item);
        out.push({ item, key, level, size: list.length, pos: i + 1, parent, hasChildren: !!kids?.length });
        if (kids?.length && openSet.has(key)) walk(kids, level + 1, key);
      });
    };
    walk(items, 1);
    return out;
  }, [items, getKey, getChildren, openSet]);

  const active = rows.find((r) => r.key === focusKey) ? focusKey : (rows[0]?.key ?? null);
  const toggle = (key: string, to?: boolean) => {
    const isOpen = openSet.has(key);
    const want = to ?? !isOpen;
    if (want === isOpen) return;
    setOpen(want ? [...open, key] : open.filter((k) => k !== key));
  };
  const pendingFocus = useRef(false);
  const focusRow = (key: string) => {
    pendingFocus.current = true;
    setFocusKey(key);
  };
  useIsoLayoutEffect(() => {
    if (!pendingFocus.current || !focusKey) return;
    pendingFocus.current = false;
    body.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(focusKey)}"]`)?.focus();
  }, [focusKey]);

  const onKey = (e: KeyboardEvent, r: Flat<T>, i: number) => {
    const map: Record<string, () => void> = {
      ArrowDown: () => rows[i + 1] && focusRow(rows[i + 1].key),
      ArrowUp: () => rows[i - 1] && focusRow(rows[i - 1].key),
      Home: () => focusRow(rows[0].key),
      End: () => focusRow(rows[rows.length - 1].key),
      ArrowRight: () => {
        if (!r.hasChildren) return;
        if (!openSet.has(r.key)) toggle(r.key, true);
        else if (rows[i + 1]) focusRow(rows[i + 1].key);
      },
      ArrowLeft: () => {
        if (r.hasChildren && openSet.has(r.key)) toggle(r.key, false);
        else if (r.parent) focusRow(r.parent);
      },
      Enter: () => r.hasChildren && toggle(r.key),
    };
    const go = map[arrowKey(e)];
    if (go) {
      e.preventDefault();
      go();
    }
  };

  const template = columns.map((c) => c.width ?? "minmax(8rem, 1fr)").join(" ");
  return (
    <div className={cx("nv-table-tree", className)} role="treegrid" aria-label={label} style={{ ["--nv-tree-cols" as string]: template }}>
      <div role="rowgroup" className="nv-table-tree__head">
        <div role="row" className="nv-table-tree__row">
          {columns.map((c) => (
            <div key={c.key} role="columnheader" className="nv-table-tree__cell" data-align={c.align}>
              {c.header}
            </div>
          ))}
        </div>
      </div>
      <div role="rowgroup" ref={body}>
        {rows.map((r, i) => (
          <div
            key={r.key}
            role="row"
            data-key={r.key}
            className="nv-table-tree__row"
            aria-level={r.level}
            aria-setsize={r.size}
            aria-posinset={r.pos}
            aria-expanded={r.hasChildren ? openSet.has(r.key) : undefined}
            tabIndex={r.key === active ? 0 : -1}
            onKeyDown={(e) => onKey(e, r, i)}
            onFocus={() => setFocusKey(r.key)}
          >
            {columns.map((c, ci) => (
              <div key={c.key} role="gridcell" className="nv-table-tree__cell" data-align={c.align}>
                {ci === 0 ? (
                  <span className="nv-table-tree__first" style={{ paddingInlineStart: `${(r.level - 1) * 1.25}rem` }}>
                    {r.hasChildren ? (
                      <button
                        type="button"
                        tabIndex={-1}
                        className="nv-table-tree__toggle"
                        aria-label={openSet.has(r.key) ? tr("Collapse") : tr("Expand")}
                        onClick={() => toggle(r.key)}
                      >
                        <Icon name="chevron-right" />
                      </button>
                    ) : (
                      <span className="nv-table-tree__spacer" />
                    )}
                    {c.cell(r.item)}
                  </span>
                ) : (
                  c.cell(r.item)
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
