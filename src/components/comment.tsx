"use client";

import { type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { Icon } from "../lib/icons.tsx";
import { Avatar } from "./images.tsx";

export type CommentAction = { label: string; onClick: () => void; pressed?: boolean };

export type CommentProps = {
  author: { name: string; src?: string; href?: string };
  /** A small label after the name, like “Author” or “Staff”. */
  role?: ReactNode;
  /** When it was written. Use a <time> with a dateTime for screen readers and search. */
  time?: ReactNode;
  edited?: boolean;
  /** Says who can see it, like “Only visible to the studio team”. */
  restrictedTo?: string;
  children: ReactNode;
  actions?: CommentAction[];
  /** Shows that the comment is being sent. */
  saving?: boolean;
  /** Shows that it failed to send, with actions like Retry and Cancel. */
  error?: { message: string; actions: CommentAction[] };
  /** Replies, as more Comment elements. */
  replies?: ReactNode;
  /** Highlights it, like when someone follows a link straight to it. */
  highlighted?: boolean;
  id?: string;
  className?: string;
};

/** One comment in a discussion, with its author, time, actions and replies. Use a list of them
 *  under an order, a task or a document. */
export function Comment({ author, role, time, edited, restrictedTo, children, actions, saving, error, replies, highlighted, id, className }: CommentProps) {
  const tr = useLabels();
  return (
    <article id={id} className={cx("nv-comment", className)} data-highlighted={highlighted ? "" : undefined} data-saving={saving ? "" : undefined} aria-label={tr("Comment by {name}", { name: author.name })}>
      <Avatar name={author.name} src={author.src} size="md" decorative />
      <div className="nv-comment__main">
        <header className="nv-comment__head">
          {author.href ? (
            <a className="nv-comment__author" href={author.href}>
              {author.name}
            </a>
          ) : (
            <span className="nv-comment__author">{author.name}</span>
          )}
          {role && <span className="nv-comment__role">{role}</span>}
          {time && <span className="nv-comment__time">{time}</span>}
          {edited && <span className="nv-comment__edited">{tr("Edited")}</span>}
          {restrictedTo && (
            <span className="nv-comment__restricted">
              <Icon name="lock" />
              {restrictedTo}
            </span>
          )}
        </header>
        <div className="nv-comment__body">{children}</div>
        {saving && (
          <p className="nv-comment__state" role="status">
            {tr("Sending…")}
          </p>
        )}
        {error ? (
          <div className="nv-comment__error" role="alert">
            <Icon name="alert-circle" />
            <span>{error.message}</span>
            {error.actions.map((a) => (
              <button key={a.label} type="button" className="nv-comment__action" onClick={a.onClick}>
                {a.label}
              </button>
            ))}
          </div>
        ) : (
          !saving &&
          actions &&
          actions.length > 0 && (
            <div className="nv-comment__actions">
              {actions.map((a) => (
                <button key={a.label} type="button" className="nv-comment__action" onClick={a.onClick} aria-pressed={a.pressed}>
                  {a.label}
                </button>
              ))}
            </div>
          )
        )}
        {replies && <div className="nv-comment__replies">{replies}</div>}
      </div>
    </article>
  );
}
