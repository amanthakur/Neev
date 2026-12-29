"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { Icon, type IconSource } from "../lib/icons.tsx";

/* ---------- Breadcrumbs ---------- */

export type Crumb = { label: string; href?: string; onClick?: () => void };

export type BreadcrumbsProps = {
  /** From the top level down. The last item is the current page. */
  items: Crumb[];
  /** With more items than this, the middle ones fold into “…” until pressed. */
  maxItems?: number;
  label?: string;
  className?: string;
};

/** Where the current page sits in the product, with a link to each level above it. */
export function Breadcrumbs({ items, maxItems = 5, label: labelProp, className }: BreadcrumbsProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Breadcrumbs") : labelProp;
  const [expanded, setExpanded] = useState(false);
  const fold = !expanded && items.length > maxItems;
  const shown: (Crumb | "fold")[] = fold ? [items[0], "fold", ...items.slice(items.length - (maxItems - 2))] : items;
  return (
    <nav aria-label={label} className={cx("nv-breadcrumbs", className)}>
      <ol>
        {shown.map((c, i) => {
          const last = i === shown.length - 1;
          if (c === "fold") {
            return (
              <li key="fold">
                <button type="button" className="nv-breadcrumbs__fold" aria-label={tr("Show {count} more levels", { count: items.length - maxItems + 1 })} onClick={() => setExpanded(true)}>
                  …
                </button>
              </li>
            );
          }
          return (
            <li key={`${c.label}-${i}`}>
              {last ? (
                <span aria-current="page" className="nv-breadcrumbs__current">
                  {c.label}
                </span>
              ) : c.href ? (
                <a href={c.href} className="nv-breadcrumbs__link">
                  {c.label}
                </a>
              ) : (
                <button type="button" className="nv-breadcrumbs__link" onClick={c.onClick}>
                  {c.label}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------- Pagination ---------- */

/** Page numbers to show around the current one, with gaps as "gap". Always 7 slots or fewer. */
export function pageItems(page: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "gap", total];
  if (page >= total - 3) return [1, "gap", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "gap", page - 1, page, page + 1, "gap", total];
}

export type PaginationProps = {
  /** The current page, from 1. */
  page: number;
  /** How many pages there are. */
  total: number;
  onChange?: (page: number) => void;
  /** Makes pages real links, so people can open them in a new tab or share them. */
  getHref?: (page: number) => string;
  label?: string;
  className?: string;
};

/** Moves between pages of a long list. Shows the first and last pages and the ones around the
 *  current page. Use it under lists people browse; for tables, DataTable has its own. */
export function Pagination({ page, total, onChange, getHref, label: labelProp, className }: PaginationProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Pagination") : labelProp;
  const go = (p: number) => onChange?.(p);
  const control = (p: number, content: ReactNode, aria: string, extra: { current?: boolean; disabled?: boolean; kind: string }) => {
    const props = {
      className: "nv-pagination__item",
      "data-kind": extra.kind,
      "aria-label": aria,
      "aria-current": extra.current ? ("page" as const) : undefined,
    };
    if (extra.disabled) {
      return (
        <button {...props} type="button" disabled>
          {content}
        </button>
      );
    }
    return getHref ? (
      <a {...props} href={getHref(p)} onClick={onChange ? (e) => (e.preventDefault(), go(p)) : undefined}>
        {content}
      </a>
    ) : (
      <button {...props} type="button" onClick={() => go(p)}>
        {content}
      </button>
    );
  };
  return (
    <nav aria-label={label} className={cx("nv-pagination", className)}>
      <ul>
        <li>{control(page - 1, <Icon name="chevron-left" />, tr("Previous page"), { kind: "arrow", disabled: page <= 1 })}</li>
        {pageItems(page, total).map((p, i) => (
          <li key={p === "gap" ? `gap-${i}` : p}>
            {p === "gap" ? (
              <span className="nv-pagination__gap" aria-hidden="true">
                …
              </span>
            ) : (
              control(p, p, tr("Page {p}", { p }), { kind: "page", current: p === page })
            )}
          </li>
        ))}
        <li>{control(page + 1, <Icon name="chevron-right" />, tr("Next page"), { kind: "arrow", disabled: page >= total })}</li>
      </ul>
    </nav>
  );
}

/* ---------- Menu (a static list of actions or links) ---------- */

/** A list of actions or links shown in place, like a settings sidebar or the inside of a popup.
 *  For a menu that opens from a button, use DropdownMenu. */
export function MenuGroup({ className, maxHeight, style, ...props }: ComponentProps<"div"> & { maxHeight?: string }) {
  return <div className={cx("nv-menu-group", className)} style={{ maxHeight, ...style }} {...props} />;
}

/** A titled part of a MenuGroup. */
export function MenuSection({ title, separator, children, className }: { title?: string; separator?: boolean; children: ReactNode; className?: string }) {
  return (
    <section className={cx("nv-menu-section", className)} data-separator={separator ? "" : undefined} aria-label={title}>
      {title && (
        <p className="nv-menu-section__title" aria-hidden="true">
          {title}
        </p>
      )}
      <ul>{children}</ul>
    </section>
  );
}

export type MenuItemProps = {
  children: ReactNode;
  description?: ReactNode;
  icon?: IconSource;
  /** Something at the end: a count, a shortcut, a lozenge. */
  after?: ReactNode;
  /** Makes it a link. */
  href?: string;
  onClick?: () => void;
  /** The current page or choice. */
  selected?: boolean;
  disabled?: boolean;
  className?: string;
};

/** One item in a MenuSection. A link when it has `href`, otherwise a button. */
export function MenuItem({ children, description, icon, after, href, onClick, selected, disabled, className }: MenuItemProps) {
  const inner = (
    <>
      {icon && <Icon name={icon} className="nv-menu-item__icon" />}
      <span className="nv-menu-item__text">
        <span className="nv-menu-item__label">{children}</span>
        {description && <span className="nv-menu-item__desc">{description}</span>}
      </span>
      {after && <span className="nv-menu-item__after">{after}</span>}
    </>
  );
  const common = { className: cx("nv-menu-item", className), "data-selected": selected ? "" : undefined };
  return (
    <li>
      {href && !disabled ? (
        <a {...common} href={href} aria-current={selected ? "page" : undefined} onClick={onClick}>
          {inner}
        </a>
      ) : (
        <button {...common} type="button" onClick={onClick} disabled={disabled} aria-pressed={selected === undefined ? undefined : selected}>
          {inner}
        </button>
      )}
    </li>
  );
}
