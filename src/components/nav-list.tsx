"use client";

import { useId, useState, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";

export type NavListItem = {
  label: string;
  href?: string;
  icon?: IconSource;
  /** The page people are on. Its parent opens by itself. */
  current?: boolean;
  /** At the end of the row: a count, a badge. */
  trailing?: ReactNode;
  /** Sub-items. The row becomes a button that opens and closes them. */
  children?: NavListItem[];
  defaultOpen?: boolean;
  onClick?: () => void;
};
export type NavListGroup = { title: string; items: NavListItem[] };

export type NavListProps = {
  items: (NavListItem | NavListGroup)[];
  /** Names the navigation, like "Settings" or "Repository". */
  label: string;
  className?: string;
};

const isGroup = (x: NavListItem | NavListGroup): x is NavListGroup => "title" in x && "items" in x;
const hasCurrent = (item: NavListItem): boolean => !!item.current || !!item.children?.some(hasCurrent);

function Row({ item, depth }: { item: NavListItem; depth: number }) {
  const id = useId();
  const [open, setOpen] = useState(item.defaultOpen ?? hasCurrent(item));
  const inner = (
    <>
      {item.icon && <Icon name={item.icon} className="nv-nav-list__icon" />}
      <span className="nv-nav-list__label">{item.label}</span>
      {item.trailing && <span className="nv-nav-list__trailing">{item.trailing}</span>}
    </>
  );
  if (item.children?.length) {
    const childCurrent = item.children.some(hasCurrent);
    return (
      <li>
        <button
          type="button"
          className="nv-nav-list__item"
          aria-expanded={open}
          aria-controls={id}
          data-depth={depth}
          data-has-current={childCurrent && !open ? "" : undefined}
          onClick={() => setOpen(!open)}
        >
          {inner}
          <Icon name="chevron-down" className="nv-nav-list__chevron" />
        </button>
        <ul id={id} hidden={!open}>
          {item.children.map((c, i) => (
            <Row key={`${c.label}-${i}`} item={c} depth={depth + 1} />
          ))}
        </ul>
      </li>
    );
  }
  return (
    <li>
      {item.href ? (
        <a className="nv-nav-list__item" href={item.href} aria-current={item.current ? "page" : undefined} data-depth={depth} onClick={item.onClick}>
          {inner}
        </a>
      ) : (
        <button type="button" className="nv-nav-list__item" aria-current={item.current ? "page" : undefined} data-depth={depth} onClick={item.onClick}>
          {inner}
        </button>
      )}
    </li>
  );
}

/** Navigation for the side of a page: links, nested sections and group titles. The current page is
 *  marked with aria-current and a bar at the start. Use it in a sidebar or a settings layout. */
export function NavList({ items, label, className }: NavListProps) {
  const id = useId();
  return (
    <nav aria-label={label} className={cx("nv-nav-list", className)}>
      <ul>
        {items.map((x, g) =>
          isGroup(x) ? (
            <li key={`g${g}`} className="nv-nav-list__group">
              <h3 id={`${id}-${g}`} className="nv-nav-list__title">
                {x.title}
              </h3>
              <ul aria-labelledby={`${id}-${g}`}>
                {x.items.map((it, i) => (
                  <Row key={`${it.label}-${i}`} item={it} depth={0} />
                ))}
              </ul>
            </li>
          ) : (
            <Row key={`${x.label}-${g}`} item={x} depth={0} />
          ),
        )}
      </ul>
    </nav>
  );
}
