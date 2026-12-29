"use client";

import { type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { Avatar } from "./images.tsx";

/* ---------- ActivityFeed ---------- */

export type ActivityItem = {
  id: string;
  /** Who did it. Leave out for things the system did, and give an icon instead. */
  actor?: { name: string; src?: string };
  icon?: IconSource;
  /** What happened, after the name: “shipped order #1042”. */
  action: ReactNode;
  /** When. Use a <time dateTime> element. */
  time: ReactNode;
  /** More detail under the line: a quote, a file, a change. */
  content?: ReactNode;
  unread?: boolean;
};

export type ActivityFeedProps = {
  items: ActivityItem[];
  /** Names the list, like "Order activity". */
  label: string;
  /** Draws a line joining the events, like a timeline. */
  connected?: boolean;
  className?: string;
};

/** What happened, newest first: who did what, and when. Use it on an order, a customer or a
 *  project to show its history. */
export function ActivityFeed({ items, label, connected = true, className }: ActivityFeedProps) {
  const tr = useLabels();
  return (
    <ol className={cx("nv-activity", className)} aria-label={label} data-connected={connected ? "" : undefined}>
      {items.map((it) => (
        <li key={it.id} className="nv-activity__item" data-unread={it.unread ? "" : undefined}>
          <span className="nv-activity__mark">
            {it.actor ? (
              <Avatar name={it.actor.name} src={it.actor.src} size="md" decorative />
            ) : (
              <span className="nv-activity__icon" aria-hidden="true">
                <Icon name={it.icon ?? "zap"} />
              </span>
            )}
          </span>
          <div className="nv-activity__body">
            <p className="nv-activity__line">
              {it.actor && <strong className="nv-activity__actor">{it.actor.name}</strong>} {it.action}
              <span className="nv-activity__time">{it.time}</span>
              {it.unread && <span className="nv-sr-only">{tr(", unread")}</span>}
            </p>
            {it.content && <div className="nv-activity__content">{it.content}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ---------- NotificationList ---------- */

export type NotificationItem = {
  id: string;
  title: ReactNode;
  body?: ReactNode;
  time: ReactNode;
  unread?: boolean;
  /** A person, for things people did. */
  actor?: { name: string; src?: string };
  /** An icon, for things the system did. */
  icon?: IconSource;
  tone?: "neutral" | "accent" | "success" | "warning" | "danger" | "info";
  /** Where the notification leads. */
  href?: string;
  onClick?: () => void;
};

export type NotificationListProps = {
  items: NotificationItem[];
  onMarkAllRead?: () => void;
  /** Called when a notification is opened, to mark it read. */
  onOpen?: (id: string) => void;
  title?: string;
  /** Shown when there are none. */
  empty?: ReactNode;
  /** Shown under the list, like a link to all notifications. */
  footer?: ReactNode;
  className?: string;
};

/** A list of notifications with unread ones marked, usually inside a Popup from a bell button. */
export function NotificationList({ items, onMarkAllRead, onOpen, title: titleProp, empty: emptyProp, footer, className }: NotificationListProps) {
  const tr = useLabels();
  const title = titleProp === undefined ? tr("Notifications") : titleProp;
  const empty = emptyProp === undefined ? tr("You’re all caught up.") : emptyProp;
  const unread = items.filter((i) => i.unread).length;
  return (
    <section className={cx("nv-notifications", className)} aria-label={title}>
      <header className="nv-notifications__head">
        <h2 className="nv-notifications__title">
          {title}
          {unread > 0 && (
            <>
              {" "}
              <span className="nv-notifications__count">{unread} {tr("unread")}</span>
            </>
          )}
        </h2>
        {onMarkAllRead && unread > 0 && (
          <button type="button" className="nv-notifications__all" onClick={onMarkAllRead}>
            {tr("Mark all as read")}
          </button>
        )}
      </header>
      {items.length === 0 ? (
        <p className="nv-notifications__empty">{empty}</p>
      ) : (
        <ul className="nv-notifications__list">
          {items.map((n) => {
            const inner = (
              <>
                {n.actor ? (
                  <Avatar name={n.actor.name} src={n.actor.src} size="md" decorative />
                ) : (
                  <span className="nv-notifications__icon" data-tone={n.tone ?? "neutral"} aria-hidden="true">
                    <Icon name={n.icon ?? "bell"} />
                  </span>
                )}
                <span className="nv-notifications__text">
                  <span className="nv-notifications__item-title">{n.title}</span>
                  {n.body && <span className="nv-notifications__body">{n.body}</span>}
                  <span className="nv-notifications__time">{n.time}</span>
                </span>
                {n.unread && (
                  <span className="nv-notifications__dot">
                    <span className="nv-sr-only">{tr("Unread")}</span>
                  </span>
                )}
              </>
            );
            const open = () => {
              onOpen?.(n.id);
              n.onClick?.();
            };
            return (
              <li key={n.id} data-unread={n.unread ? "" : undefined}>
                {n.href ? (
                  <a className="nv-notifications__item" href={n.href} onClick={open}>
                    {inner}
                  </a>
                ) : (
                  <button type="button" className="nv-notifications__item" onClick={open}>
                    {inner}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {footer && <footer className="nv-notifications__foot">{footer}</footer>}
    </section>
  );
}
