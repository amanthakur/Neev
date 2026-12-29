"use client";

import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { arrowKey, useControllable, useIsoLayoutEffect } from "../lib/hooks.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";

export type TreeNode = {
  id: string;
  label: string;
  icon?: IconSource;
  /** Something at the end of the row, like a count. */
  after?: ReactNode;
  children?: TreeNode[];
  disabled?: boolean;
};

export type TreeViewProps = {
  items: TreeNode[];
  /** Names the tree, like "Folders". */
  label: string;
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string) => void;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  className?: string;
};

type Row = { node: TreeNode; level: number; parent?: string; size: number; pos: number };

/** A tree of folders, categories or pages to move around. One tab stop; arrows move, Right opens,
 *  Left closes or goes to the parent, Enter or Space selects, and typing a letter jumps to the next
 *  item that starts with it. */
export function TreeView({ items, label, selected, defaultSelected = null, onSelect, expanded, defaultExpanded = [], onExpandedChange, className }: TreeViewProps) {
  const [sel, setSel] = useControllable<string | null>(selected, defaultSelected, (v) => v && onSelect?.(v));
  const [open, setOpen] = useControllable<string[]>(expanded, defaultExpanded, onExpandedChange);
  const [focusId, setFocusId] = useState<string | null>(null);
  const tree = useRef<HTMLUListElement>(null);
  const pending = useRef(false);
  const openSet = useMemo(() => new Set(open), [open]);

  const rows = useMemo(() => {
    const out: Row[] = [];
    const walk = (list: TreeNode[], level: number, parent?: string) =>
      list.forEach((node, i) => {
        out.push({ node, level, parent, size: list.length, pos: i + 1 });
        if (node.children?.length && openSet.has(node.id)) walk(node.children, level + 1, node.id);
      });
    walk(items, 1);
    return out;
  }, [items, openSet]);

  const tabStop = rows.find((r) => r.node.id === focusId)?.node.id ?? rows.find((r) => r.node.id === sel)?.node.id ?? rows[0]?.node.id;

  useIsoLayoutEffect(() => {
    if (!pending.current || !focusId) return;
    pending.current = false;
    tree.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(focusId)}"]`)?.focus();
  }, [focusId]);

  const focus = (id: string) => {
    pending.current = true;
    setFocusId(id);
  };
  const toggle = (id: string, to?: boolean) => {
    const is = openSet.has(id);
    const want = to ?? !is;
    if (want !== is) setOpen(want ? [...open, id] : open.filter((x) => x !== id));
  };

  const onKey = (e: KeyboardEvent, r: Row, i: number) => {
    const kids = !!r.node.children?.length;
    const keys: Record<string, () => void> = {
      ArrowDown: () => rows[i + 1] && focus(rows[i + 1].node.id),
      ArrowUp: () => rows[i - 1] && focus(rows[i - 1].node.id),
      Home: () => focus(rows[0].node.id),
      End: () => focus(rows[rows.length - 1].node.id),
      ArrowRight: () => {
        if (!kids) return;
        if (!openSet.has(r.node.id)) toggle(r.node.id, true);
        else if (rows[i + 1]) focus(rows[i + 1].node.id);
      },
      ArrowLeft: () => {
        if (kids && openSet.has(r.node.id)) toggle(r.node.id, false);
        else if (r.parent) focus(r.parent);
      },
      Enter: () => !r.node.disabled && setSel(r.node.id),
      " ": () => !r.node.disabled && setSel(r.node.id),
    };
    const go = keys[arrowKey(e)];
    if (go) {
      e.preventDefault();
      go();
    } else if (e.key.length === 1 && /\S/.test(e.key)) {
      // Type-ahead: the next visible item starting with that letter.
      const ch = e.key.toLowerCase();
      const after = [...rows.slice(i + 1), ...rows.slice(0, i + 1)];
      const hit = after.find((x) => x.node.label.toLowerCase().startsWith(ch));
      if (hit) focus(hit.node.id);
    }
  };

  const render = (list: TreeNode[], level: number): ReactNode =>
    list.map((node) => {
      const r = rows.find((x) => x.node.id === node.id);
      if (!r) return null;
      const i = rows.indexOf(r);
      const kids = !!node.children?.length;
      const isOpen = openSet.has(node.id);
      return (
        <li
          key={node.id}
          role="treeitem"
          data-id={node.id}
          aria-level={level}
          aria-setsize={r.size}
          aria-posinset={r.pos}
          aria-expanded={kids ? isOpen : undefined}
          aria-selected={sel === node.id}
          aria-disabled={node.disabled || undefined}
          tabIndex={node.id === tabStop ? 0 : -1}
          className="nv-tree__item"
          onKeyDown={(e) => {
            e.stopPropagation();
            onKey(e, r, i);
          }}
          onFocus={(e) => {
            e.stopPropagation();
            setFocusId(node.id);
          }}
        >
          <div
            className="nv-tree__row"
            style={{ paddingInlineStart: `calc(${level - 1} * 1.25rem + var(--nv-space-xs))` }}
            onClick={() => {
              if (kids) toggle(node.id);
              if (!node.disabled) setSel(node.id);
              focus(node.id);
            }}
          >
            <span className="nv-tree__chev" aria-hidden="true">
              {kids && <Icon name="chevron-right" />}
            </span>
            {node.icon && <Icon name={node.icon} className="nv-tree__icon" />}
            <span className="nv-tree__label">{node.label}</span>
            {node.after && <span className="nv-tree__after">{node.after}</span>}
          </div>
          {kids && isOpen && (
            <ul role="group" className="nv-tree__group">
              {render(node.children!, level + 1)}
            </ul>
          )}
        </li>
      );
    });

  return (
    <ul ref={tree} role="tree" aria-label={label} className={cx("nv-tree", className)}>
      {render(items, 1)}
    </ul>
  );
}
