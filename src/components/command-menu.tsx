"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useIsoLayoutEffect } from "../lib/hooks.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";

export type CommandItem = {
  id: string;
  label: string;
  description?: string;
  icon?: IconSource;
  /** Keys shown at the end, like ["⌘", "N"]. They are hints; wire the shortcut yourself. */
  shortcut?: string[];
  /** Extra words that should find this item, like "invoice bill" for "Create invoice". */
  keywords?: string;
  onSelect: () => void;
  disabled?: boolean;
};

export type CommandGroup = { title?: string; items: CommandItem[] };

export type CommandMenuProps = {
  groups: CommandGroup[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Opens the menu with ⌘ or Ctrl and this key. Set false to wire it yourself. */
  hotkey?: string | false;
  placeholder?: string;
  /** Names the dialog. */
  label?: string;
  /** Shown when nothing matches. */
  empty?: (query: string) => ReactNode;
  /** Leaves filtering to you, for server search. Called as people type. */
  onSearch?: (query: string) => void;
  className?: string;
};

/** A search box for every action and page in the app, opened with ⌘K or Ctrl+K. People type a few
 *  letters, move with the arrow keys and press Enter. It is the fastest way around for people who
 *  know what they want; menus and buttons stay for everyone else. */
export function CommandMenu({
  groups,
  open,
  onOpenChange,
  hotkey = "k",
  placeholder: placeholderProp,
  label: labelProp,
  empty: emptyProp,
  onSearch,
  className,
}: CommandMenuProps) {
  const tr = useLabels();
  const placeholder = placeholderProp === undefined ? tr("Search for an action or a page") : placeholderProp;
  const label = labelProp === undefined ? tr("Command menu") : labelProp;
  const empty = emptyProp ?? ((q) => (q ? tr("Nothing matches “{q}”", { q }) : tr("Type to search")));
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const id = useId();

  // ⌘K / Ctrl+K anywhere opens it.
  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === hotkey) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey, open, onOpenChange]);

  useIsoLayoutEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      returnTo.current = document.activeElement as HTMLElement | null;
      d.showModal();
      input.current?.focus();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  const q = query.trim().toLowerCase();
  const shown = useMemo(
    () =>
      groups
        .map((g) => ({
          ...g,
          items: onSearch || !q ? g.items : g.items.filter((i) => `${i.label} ${i.description ?? ""} ${i.keywords ?? ""}`.toLowerCase().includes(q)),
        }))
        .filter((g) => g.items.length > 0),
    [groups, q, onSearch],
  );
  const flat = shown.flatMap((g) => g.items).filter((i) => !i.disabled);
  const current = flat[Math.min(active, flat.length - 1)];

  useIsoLayoutEffect(() => {
    if (!current) return;
    document.getElementById(`${id}-${current.id}`)?.scrollIntoView?.({ block: "nearest" });
  }, [current, id]);

  const close = () => onOpenChange(false);
  const run = (item: CommandItem) => {
    close();
    item.onSelect();
  };

  return (
    <dialog
      ref={dialog}
      className={cx("nv-command", className)}
      aria-label={label}
      onClose={() => {
        setQuery("");
        setActive(0);
        if (open) onOpenChange(false);
        returnTo.current?.focus?.();
      }}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      {open && (
        <div className="nv-command__box">
          <div className="nv-command__search">
            <Icon name="search" />
            <input
              ref={input}
              role="combobox"
              aria-expanded="true"
              aria-controls={`${id}-list`}
              aria-autocomplete="list"
              aria-activedescendant={current ? `${id}-${current.id}` : undefined}
              aria-label={placeholder}
              placeholder={placeholder}
              value={query}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
                onSearch?.(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActive((i) => Math.min(flat.length - 1, i + 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive((i) => Math.max(0, i - 1));
                } else if (e.key === "Home" && e.ctrlKey) {
                  setActive(0);
                } else if (e.key === "Enter" && current) {
                  e.preventDefault();
                  run(current);
                }
              }}
            />
            <kbd className="nv-command__esc">{tr("Esc")}</kbd>
          </div>
          <div ref={list} id={`${id}-list`} role="listbox" aria-label={tr("Results")} className="nv-command__list">
            {shown.length === 0 && (
              <p className="nv-command__empty" role="presentation">
                {empty(query)}
              </p>
            )}
            {shown.map((g, gi) => (
              <div key={g.title ?? gi} role="group" aria-labelledby={g.title ? `${id}-g${gi}` : undefined} className="nv-command__group">
                {g.title && (
                  <p id={`${id}-g${gi}`} className="nv-command__title" role="presentation">
                    {g.title}
                  </p>
                )}
                {g.items.map((item) => (
                  <div
                    key={item.id}
                    id={`${id}-${item.id}`}
                    role="option"
                    aria-selected={current?.id === item.id}
                    aria-disabled={item.disabled || undefined}
                    className="nv-command__item"
                    onPointerMove={() => !item.disabled && setActive(flat.indexOf(item))}
                    onClick={() => !item.disabled && run(item)}
                  >
                    {item.icon && <Icon name={item.icon} className="nv-command__icon" />}
                    <span className="nv-command__text">
                      <span className="nv-command__label">{item.label}</span>
                      {item.description && <span className="nv-command__desc">{item.description}</span>}
                    </span>
                    {item.shortcut && (
                      <span className="nv-command__keys" aria-label={tr("Shortcut {keys}", { keys: item.shortcut.join(" ") })}>
                        {item.shortcut.map((k) => (
                          <kbd key={k}>{k}</kbd>
                        ))}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="nv-command__foot" aria-hidden="true">
            <span>
              <kbd>↑</kbd>
              <kbd>↓</kbd> {tr("to move")}
            </span>
            <span>
              <kbd>↵</kbd> {tr("to open")}
            </span>
            <span>
              <kbd>{tr("Esc")}</kbd> {tr("to close")}
            </span>
          </div>
        </div>
      )}
    </dialog>
  );
}
