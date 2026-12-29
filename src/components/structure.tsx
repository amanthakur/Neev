"use client";

import { type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { Icon } from "../lib/icons.tsx";

/* ---------- ButtonGroup ---------- */

export type ButtonGroupProps = ComponentProps<"div"> & {
  /** Names the group, like "Text alignment" or "Date range". */
  label: string;
  /** Sets the size of every button inside. */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
};

/** Buttons joined into one control, for related actions or views: "Day / Week / Month", or
 *  "Bold / Italic / Underline". Put Button elements inside; mark the current one with aria-pressed. */
export function ButtonGroup({ label, size, className, ...props }: ButtonGroupProps) {
  return <div role="group" aria-label={label} className={cx("nv-button-group", className)} data-size={size} {...props} />;
}

/* ---------- Divider ---------- */

export type DividerProps = {
  /** Text in the middle of the line, like "or" or "Older". */
  children?: ReactNode;
  orientation?: "horizontal" | "vertical";
  /** Where the text sits on a horizontal line. */
  align?: "start" | "center";
  className?: string;
};

/** A line between groups of content. With text, it names what follows. Prefer space to lines;
 *  use a divider when space alone doesn't show where one group ends. */
export function Divider({ children, orientation = "horizontal", align = "center", className }: DividerProps) {
  if (orientation === "vertical") return <span role="separator" aria-orientation="vertical" className={cx("nv-divider", className)} data-orientation="vertical" />;
  if (!children) return <hr className={cx("nv-divider", className)} />;
  return (
    <div role="separator" className={cx("nv-divider nv-divider--text", className)} data-align={align}>
      <span>{children}</span>
    </div>
  );
}

/* ---------- SectionHeader ---------- */

export type SectionHeaderProps = {
  title: ReactNode;
  /** An id for the heading, so a section can take its name from it with aria-labelledby. */
  titleId?: string;
  description?: ReactNode;
  /** Buttons or links on the right. */
  actions?: ReactNode;
  /** Tabs or filters under the title. */
  children?: ReactNode;
  /** h2 by default. */
  headingLevel?: 2 | 3 | 4;
  /** A line under the header. */
  divider?: boolean;
  className?: string;
};

/** The heading of a section inside a page, like "Team members" in settings, with its actions. */
export function SectionHeader({ title, titleId, description, actions, children, headingLevel = 2, divider = true, className }: SectionHeaderProps) {
  const H = `h${headingLevel}` as "h2";
  return (
    <header className={cx("nv-section-header", className)} data-divider={divider ? "" : undefined}>
      <div className="nv-section-header__row">
        <div className="nv-section-header__titles">
          <H id={titleId} className="nv-section-header__title">{title}</H>
          {description && <p className="nv-section-header__description">{description}</p>}
        </div>
        {actions && <div className="nv-section-header__actions">{actions}</div>}
      </div>
      {children}
    </header>
  );
}

/* ---------- FilterBar ---------- */

export type AppliedFilter = { id: string; label: ReactNode };

export type FilterBarProps = {
  /** A search box at the start. */
  search?: { value: string; onChange: (value: string) => void; placeholder?: string; label?: string };
  /** Controls that add filters, like a Combobox or a Popup with checkboxes. */
  children?: ReactNode;
  /** Filters in use, shown as removable chips under the bar. */
  applied?: AppliedFilter[];
  onRemove?: (id: string) => void;
  onClearAll?: () => void;
  /** How many results match, announced as it changes: "214 orders". */
  resultLabel?: string;
  className?: string;
};

/** Search and filters above a list or table, with the filters in use shown as chips people can
 *  remove one at a time or all at once. */
export function FilterBar({ search, children, applied = [], onRemove, onClearAll, resultLabel, className }: FilterBarProps) {
  const tr = useLabels();
  return (
    <div className={cx("nv-filter-bar", className)}>
      <div className="nv-filter-bar__row">
        {search && (
          <label className="nv-filter-bar__search">
            <span className="nv-sr-only">{search.label ?? search.placeholder ?? tr("Search")}</span>
            <Icon name="search" />
            <input type="search" className="nv-filter-bar__input" value={search.value} placeholder={search.placeholder ?? tr("Search")} onChange={(e) => search.onChange(e.target.value)} />
          </label>
        )}
        {children && <div className="nv-filter-bar__controls">{children}</div>}
        {resultLabel && (
          <p className="nv-filter-bar__count" aria-live="polite">
            {resultLabel}
          </p>
        )}
      </div>
      {applied.length > 0 && (
        <div className="nv-filter-bar__applied">
          <ul aria-label={tr("Filters in use")}>
            {applied.map((f) => (
              <li key={f.id} className="nv-filter-bar__chip">
                <span>{f.label}</span>
                {onRemove && (
                  <button type="button" aria-label={tr("Remove filter {label}", { label: typeof f.label === "string" ? f.label : f.id })} onClick={() => onRemove(f.id)}>
                    <Icon name="close" />
                  </button>
                )}
              </li>
            ))}
          </ul>
          {onClearAll && (
            <button type="button" className="nv-filter-bar__clear" onClick={onClearAll}>
              {tr("Clear all")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
