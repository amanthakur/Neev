"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { arrowKey, isRtl } from "../lib/hooks.ts";
import { Icon } from "../lib/icons.tsx";

/* ---------- Page ---------- */

export type PageProps = {
  children: ReactNode;
  /** A Banner above everything. */
  banner?: ReactNode;
  /** A panel beside the content, like details for the selected row. */
  aside?: ReactNode;
  /** Fluid for tables and dashboards, wide for settings, narrow for reading and single forms. */
  width?: "fluid" | "wide" | "narrow";
  className?: string;
};

/** The frame of one page's content: optional banner, the content at a width that suits it, and an
 *  optional side panel. Put it inside SidebarLayout's main area. */
export function Page({ children, banner, aside, width = "fluid", className }: PageProps) {
  return (
    <div className={cx("nv-page", className)} data-width={width} data-aside={aside ? "" : undefined}>
      {banner && <div className="nv-page__banner">{banner}</div>}
      <div className="nv-page__body">
        <div className="nv-page__content">{children}</div>
        {aside}
      </div>
    </div>
  );
}

/* ---------- PageHeader ---------- */

export type PageHeaderProps = {
  title: ReactNode;
  /** Breadcrumbs above the title. */
  breadcrumbs?: ReactNode;
  description?: ReactNode;
  /** Buttons on the right: the main action last. */
  actions?: ReactNode;
  /** A row under the title, for search and filters. */
  bottomBar?: ReactNode;
  /** The page's main heading is h1; use 2 inside a page that already has one. */
  headingLevel?: 1 | 2;
  /** Cuts a long title to one line, with the full title in a tooltip. */
  truncate?: boolean;
  className?: string;
};

/** The top of a page: where you are, what the page is, and what you can do here. */
export function PageHeader({ title, breadcrumbs, description, actions, bottomBar, headingLevel = 1, truncate, className }: PageHeaderProps) {
  const H = headingLevel === 2 ? "h2" : "h1";
  return (
    <header className={cx("nv-page-header", className)}>
      {breadcrumbs && <div className="nv-page-header__crumbs">{breadcrumbs}</div>}
      <div className="nv-page-header__row">
        <div className="nv-page-header__titles">
          <H className="nv-page-header__title" data-truncate={truncate ? "" : undefined} title={truncate && typeof title === "string" ? title : undefined}>
            {title}
          </H>
          {description && <p className="nv-page-header__description">{description}</p>}
        </div>
        {actions && <div className="nv-page-header__actions">{actions}</div>}
      </div>
      {bottomBar && <div className="nv-page-header__bar">{bottomBar}</div>}
    </header>
  );
}

/* ---------- Panel ---------- */

export type PanelProps = {
  title: ReactNode;
  children: ReactNode;
  /** A close button in the header. */
  onClose?: () => void;
  /** Lets people drag (or use the arrow keys on) the edge to change the width. */
  resizable?: boolean;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  onWidthChange?: (width: number) => void;
  /** Buttons pinned to the bottom. */
  footer?: ReactNode;
  className?: string;
};

/** A side panel next to the page content, for details of the selected thing. Unlike a Drawer it
 *  doesn't cover the page, so people can compare and keep working. On small screens it fills the
 *  width under the content. */
export function Panel({ title, children, onClose, resizable, defaultWidth = 360, minWidth = 280, maxWidth = 640, onWidthChange, footer, className }: PanelProps) {
  const tr = useLabels();
  const [width, setWidth] = useState(defaultWidth);
  const titleId = useId();
  const drag = useRef<{ x: number; w: number } | null>(null);
  const set = (w: number) => {
    const next = Math.round(Math.min(maxWidth, Math.max(minWidth, w)));
    setWidth(next);
    onWidthChange?.(next);
  };
  return (
    <aside className={cx("nv-panel", className)} aria-labelledby={titleId} style={{ ["--nv-panel-w" as string]: `${width}px` }}>
      {resizable && (
        <div
          className="nv-panel__resize"
          role="separator"
          aria-orientation="vertical"
          aria-label={tr("Resize panel")}
          aria-valuenow={width}
          aria-valuemin={minWidth}
          aria-valuemax={maxWidth}
          tabIndex={0}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 64 : 16;
            const next: Record<string, number> = { ArrowLeft: width + step, ArrowRight: width - step, Home: maxWidth, End: minWidth };
            const key = arrowKey(e);
            if (key in next) {
              e.preventDefault();
              set(next[key]);
            }
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, w: width };
          }}
          onPointerMove={(e) => drag.current && set(drag.current.w + (drag.current.x - e.clientX) * (isRtl(e.currentTarget) ? -1 : 1))}
          onPointerUp={() => (drag.current = null)}
        />
      )}
      <header className="nv-panel__head">
        <h2 id={titleId} className="nv-panel__title">
          {title}
        </h2>
        {onClose && (
          <button type="button" className="nv-panel__close" aria-label={tr("Close panel")} onClick={onClose}>
            <Icon name="close" />
          </button>
        )}
      </header>
      <div className="nv-panel__body">{children}</div>
      {footer && <footer className="nv-panel__foot">{footer}</footer>}
    </aside>
  );
}
