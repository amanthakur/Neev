"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useControllable } from "../lib/hooks.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { Avatar } from "./images.tsx";

export type ActionListItem = {
  id: string;
  label: string;
  /** A second line, or text after the label with descriptionLayout "inline". */
  description?: ReactNode;
  /** An icon, or a person's avatar, before the label. */
  leading?: IconSource | { avatar: string; src?: string };
  /** Something at the end: a count, a keyboard hint, a small icon. */
  trailing?: ReactNode;
  /** Makes the item a link. Only when nothing is selectable. */
  href?: string;
  /** Runs when the item is chosen. With selection, use onSelectedChange instead. */
  onSelect?: () => void;
  disabled?: boolean;
  /** For delete and other actions that can’t be undone. */
  danger?: boolean;
};

export type ActionListGroup = { title: string; items: ActionListItem[] };

export type ActionListProps = {
  /** Items, or groups of items with a title. */
  items: (ActionListItem | ActionListGroup)[];
  /** Names the list. */
  label: string;
  /** none: each item is a button or link. single: pick one. multiple: pick several. */
  selectionMode?: "none" | "single" | "multiple";
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** Where the description goes. */
  descriptionLayout?: "block" | "inline";
  /** Lines between items. */
  dividers?: boolean;
  className?: string;
};

const isGroup = (x: ActionListItem | ActionListGroup): x is ActionListGroup => "items" in x;

function Leading({ leading }: { leading: ActionListItem["leading"] }) {
  if (!leading) return null;
  if (typeof leading === "string" || "svg" in leading) return <Icon name={leading} className="nv-action-list__leading" />;
  return <Avatar name={leading.avatar} src={leading.src} size="sm" decorative />;
}

function Body({ item }: { item: ActionListItem }) {
  return (
    <>
      <Leading leading={item.leading} />
      <span className="nv-action-list__text">
        <span className="nv-action-list__label">{item.label}</span>
        {item.description && <span className="nv-action-list__desc">{item.description}</span>}
      </span>
      {item.trailing && <span className="nv-action-list__trailing">{item.trailing}</span>}
    </>
  );
}

/** A list of things people pick or act on, with icons, descriptions and selection. Use it inside
 *  a Popup, a side panel or a settings page. For a menu behind a button, use DropdownMenu. */
export function ActionList({ items, label, selectionMode = "none", selected, defaultSelected = [], onSelectedChange, descriptionLayout = "block", dividers, className }: ActionListProps) {
  const id = useId();
  const [chosen, setChosen] = useControllable(selected, defaultSelected, onSelectedChange);
  const root = useRef<HTMLDivElement>(null);
  const flat = items.flatMap((x) => (isGroup(x) ? x.items : [x]));
  const [active, setActive] = useState<string | null>(null);
  const tabStop = active ?? (flat.find((i) => !i.disabled && chosen.includes(i.id)) ?? flat.find((i) => !i.disabled))?.id;

  const toggle = (item: ActionListItem) => {
    if (item.disabled) return;
    if (selectionMode === "single") setChosen([item.id]);
    else setChosen(chosen.includes(item.id) ? chosen.filter((x) => x !== item.id) : [...chosen, item.id]);
    item.onSelect?.();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const options = [...(root.current?.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])') ?? [])];
    const at = options.indexOf(document.activeElement as HTMLElement);
    const go: Record<string, number> = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: options.length - 1 };
    if (e.key in go) {
      e.preventDefault();
      options[Math.max(0, Math.min(options.length - 1, go[e.key]))]?.focus();
    }
  };

  const layout = { "data-layout": descriptionLayout, "data-dividers": dividers ? "" : undefined };

  if (selectionMode === "none") {
    const row = (item: ActionListItem) => (
      <li key={item.id}>
        {item.href && !item.disabled ? (
          <a className="nv-action-list__item" href={item.href} data-danger={item.danger || undefined} onClick={item.onSelect}>
            <Body item={item} />
          </a>
        ) : (
          <button type="button" className="nv-action-list__item" disabled={item.disabled} data-danger={item.danger || undefined} onClick={item.onSelect}>
            <Body item={item} />
          </button>
        )}
      </li>
    );
    return (
      <div className={cx("nv-action-list", className)} {...layout}>
        <ul aria-label={label}>
          {items.map((x, g) =>
            isGroup(x) ? (
              <li key={`g${g}`} className="nv-action-list__group">
                <h3 id={`${id}-g${g}`} className="nv-action-list__title">
                  {x.title}
                </h3>
                <ul aria-labelledby={`${id}-g${g}`}>{x.items.map(row)}</ul>
              </li>
            ) : (
              row(x)
            ),
          )}
        </ul>
      </div>
    );
  }

  const option = (item: ActionListItem) => {
    const on = chosen.includes(item.id);
    return (
      <div
        key={item.id}
        role="option"
        aria-selected={on}
        aria-disabled={item.disabled || undefined}
        tabIndex={item.id === tabStop ? 0 : -1}
        onFocus={() => setActive(item.id)}
        className="nv-action-list__item"
        data-danger={item.danger || undefined}
        onClick={() => toggle(item)}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            toggle(item);
          }
        }}
      >
        <span className="nv-action-list__mark" data-mode={selectionMode} aria-hidden="true">
          {on && <Icon name="check" />}
        </span>
        <Body item={item} />
      </div>
    );
  };

  return (
    <div
      ref={root}
      role="listbox"
      aria-label={label}
      aria-multiselectable={selectionMode === "multiple" || undefined}
      className={cx("nv-action-list", className)}
      onKeyDown={onKeyDown}
      {...layout}
    >
      {items.map((x, g) =>
        isGroup(x) ? (
          <div key={`g${g}`} role="group" aria-labelledby={`${id}-g${g}`} className="nv-action-list__group">
            <div id={`${id}-g${g}`} role="presentation" className="nv-action-list__title">
              {x.title}
            </div>
            {x.items.map(option)}
          </div>
        ) : (
          option(x)
        ),
      )}
    </div>
  );
}
