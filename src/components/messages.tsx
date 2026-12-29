"use client";

import { useId, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { Popup } from "./overlays.tsx";

export type MessageTone = "info" | "success" | "warning" | "danger" | "discovery";
const ICONS: Record<MessageTone, IconSource> = { info: "info", success: "check-circle", warning: "alert", danger: "alert-circle", discovery: "bell" };

export type MessageAction = { label: string; href?: string; onClick?: () => void };

function Actions({ actions, className }: { actions?: MessageAction[]; className: string }) {
  if (!actions?.length) return null;
  return (
    <div className={className}>
      {actions.map((a) =>
        a.href ? (
          <a key={a.label} href={a.href} className="nv-message-action">
            {a.label}
          </a>
        ) : (
          <button key={a.label} type="button" className="nv-message-action" onClick={a.onClick}>
            {a.label}
          </button>
        ),
      )}
    </div>
  );
}

/* ---------- Banner ---------- */

export type BannerProps = {
  /** Warning and danger are for problems that affect the whole product, like an outage.
   *  Announcement is for news, like planned maintenance. */
  tone?: "warning" | "danger" | "announcement";
  children: ReactNode;
  icon?: IconSource;
  action?: MessageAction;
  /** Only announcements can be dismissed; problems stay until they are fixed. */
  onDismiss?: () => void;
  className?: string;
};

/** A full-width message at the very top of the page, for something that affects everything people
 *  do: an outage, a billing problem, maintenance tonight. Only one at a time. */
export function Banner({ tone = "warning", children, icon, action, onDismiss, className }: BannerProps) {
  const tr = useLabels();
  const problem = tone !== "announcement";
  return (
    <div className={cx("nv-banner", className)} data-tone={tone} role={problem ? "alert" : "status"}>
      <Icon name={icon ?? (tone === "danger" ? "alert-circle" : tone === "warning" ? "alert" : "bell")} className="nv-banner__icon" />
      <p className="nv-banner__text">
        {children}
        {action && (
          <>
            {" "}
            {action.href ? (
              <a className="nv-banner__action" href={action.href}>
                {action.label}
              </a>
            ) : (
              <button type="button" className="nv-banner__action" onClick={action.onClick}>
                {action.label}
              </button>
            )}
          </>
        )}
      </p>
      {onDismiss && !problem && (
        <button type="button" className="nv-banner__close" aria-label={tr("Dismiss")} onClick={onDismiss}>
          <Icon name="close" />
        </button>
      )}
    </div>
  );
}

/* ---------- SectionMessage ---------- */

export type SectionMessageProps = {
  tone?: MessageTone;
  title?: ReactNode;
  children?: ReactNode;
  icon?: IconSource;
  /** Links or buttons under the text: "Update payment", "Learn more". */
  actions?: MessageAction[];
  onDismiss?: () => void;
  className?: string;
};

/** A message about part of a page, shown in that part: a warning above a form, a tip in an
 *  empty list, a success note after an import. It stays until the situation changes. */
export function SectionMessage({ tone = "info", title, children, icon, actions, onDismiss, className }: SectionMessageProps) {
  const tr = useLabels();
  const titleId = useId();
  return (
    <section className={cx("nv-section-message", className)} data-tone={tone} aria-labelledby={title ? titleId : undefined}>
      <Icon name={icon ?? ICONS[tone]} className="nv-section-message__icon" />
      <div className="nv-section-message__body">
        {title && (
          <h3 id={titleId} className="nv-section-message__title">
            {title}
          </h3>
        )}
        {children && <div className="nv-section-message__text">{children}</div>}
        <Actions actions={actions} className="nv-section-message__actions" />
      </div>
      {onDismiss && (
        <button type="button" className="nv-section-message__close" aria-label={tr("Dismiss")} onClick={onDismiss}>
          <Icon name="close" />
        </button>
      )}
    </section>
  );
}

/* ---------- InlineMessage ---------- */

export type InlineMessageProps = {
  tone?: MessageTone;
  /** A short summary shown next to the icon, like "2 problems". */
  title: string;
  /** More text, shown in a popup when people press the message. */
  children: ReactNode;
  /** A second line beside the title, lighter. */
  secondaryText?: string;
  className?: string;
};

/** A small message next to the thing it's about, like “2 problems” beside a table row. Pressing it
 *  opens the details. Use it where a section message would take too much room. */
export function InlineMessage({ tone = "info", title, children, secondaryText, className }: InlineMessageProps) {
  return (
    <Popup
      label={title}
      placement={{ side: "bottom", align: "start" }}
      trigger={(props) => (
        <button {...props} type="button" className={cx("nv-inline-message", className)} data-tone={tone}>
          <Icon name={ICONS[tone]} />
          <span className="nv-inline-message__title">{title}</span>
          {secondaryText && <span className="nv-inline-message__secondary">{secondaryText}</span>}
        </button>
      )}
    >
      <div className="nv-inline-message__content">{children}</div>
    </Popup>
  );
}
