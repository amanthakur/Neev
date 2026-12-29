"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useControllable, useIsoLayoutEffect } from "../lib/hooks.ts";
import { Icon } from "../lib/icons.tsx";

export type InlineEditProps = {
  /** Names the field for screen readers and in the edit button: “Edit {label}”. */
  label: string;
  /** Shows the label above the field too. */
  showLabel?: boolean;
  value?: string;
  defaultValue?: string;
  /** Called when people confirm. Return a message to keep the editor open and show it as an error,
   *  or a promise for saving to a server. */
  onConfirm?: (value: string) => void | string | undefined | Promise<void | string | undefined>;
  onCancel?: () => void;
  /** Checks the value as people type; return a message to show it as an error. */
  validate?: (value: string) => string | undefined;
  /** A text area instead of one line. Enter adds a line; Ctrl or ⌘ + Enter confirms. */
  multiline?: boolean;
  /** Shown in the read view when empty. */
  placeholder?: string;
  /** How the value looks when not editing. Defaults to the text itself. */
  readView?: (value: string) => ReactNode;
  /** Leaving the field confirms by default, like most spreadsheet cells. Set false to keep it open. */
  confirmOnBlur?: boolean;
  /** Hide the confirm and cancel buttons. Enter and Escape still work. */
  hideActions?: boolean;
  startEditing?: boolean;
  disabled?: boolean;
  className?: string;
};

/** Text people can change where it is, without a separate form: a title, a price, a note.
 *  Press the text (or Enter on it) to edit; Enter confirms, Escape cancels. */
export function InlineEdit({
  label,
  showLabel,
  value,
  defaultValue = "",
  onConfirm,
  onCancel,
  validate,
  multiline,
  placeholder: placeholderProp,
  readView,
  confirmOnBlur = true,
  hideActions,
  startEditing = false,
  disabled,
  className,
}: InlineEditProps) {
  const tr = useLabels();
  const placeholder = placeholderProp === undefined ? tr("Add a value") : placeholderProp;
  const [saved, setSaved] = useControllable<string>(value, defaultValue);
  const [editing, setEditing] = useState(startEditing);
  const [draft, setDraft] = useState(saved);
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const readButton = useRef<HTMLButtonElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const errorId = useId();
  const returnFocus = useRef(false);

  useIsoLayoutEffect(() => {
    if (editing) {
      field.current?.focus();
      field.current?.select();
    } else if (returnFocus.current) {
      returnFocus.current = false;
      readButton.current?.focus();
    }
  }, [editing]);

  // The field is disabled while it saves, which drops focus. If saving fails, hand it back, so
  // people can fix the text or press Escape straight away.
  const failed = useRef(false);
  useIsoLayoutEffect(() => {
    if (saving || !failed.current) return;
    failed.current = false;
    field.current?.focus();
  }, [saving]);

  const start = () => {
    if (disabled) return;
    setDraft(saved);
    setError(undefined);
    setEditing(true);
  };

  const cancel = (focus = true) => {
    returnFocus.current = focus;
    setEditing(false);
    setError(undefined);
    onCancel?.();
  };

  const confirm = async (focus = true) => {
    if (saving) return;
    const problem = validate?.(draft);
    if (problem) {
      setError(problem);
      return;
    }
    if (draft === saved) return cancel(focus);
    setSaving(true);
    const result = await onConfirm?.(draft);
    failed.current = typeof result === "string";
    setSaving(false);
    if (typeof result === "string") {
      setError(result);
      return;
    }
    setSaved(draft);
    returnFocus.current = focus;
    setEditing(false);
  };

  const shownLabel = showLabel ? (
    <span id={labelId} className="nv-label nv-inline-edit__label">
      {label}
    </span>
  ) : null;

  if (!editing) {
    return (
      <div className={cx("nv-inline-edit", className)} data-disabled={disabled ? "" : undefined}>
        {shownLabel}
        <button ref={readButton} type="button" className="nv-inline-edit__read" onClick={start} disabled={disabled} data-empty={saved ? undefined : ""}>
          <span className="nv-inline-edit__value">
            {saved ? (readView ? readView(saved) : saved) : placeholder}
            <span className="nv-sr-only">{tr(", edit")} {label}</span>
          </span>
          <Icon name="pen" className="nv-inline-edit__pen" />
        </button>
      </div>
    );
  }

  const Field = multiline ? "textarea" : "input";
  return (
    <div
      ref={wrap}
      className={cx("nv-inline-edit", className)}
      data-editing=""
      onBlur={(e) => {
        if (!confirmOnBlur || wrap.current?.contains(e.relatedTarget as Node)) return;
        void confirm(false);
      }}
    >
      {shownLabel}
      <div className="nv-inline-edit__edit">
        <Field
          ref={field}
          className={cx("nv-field", multiline && "nv-textarea")}
          value={draft}
          aria-label={showLabel ? undefined : label}
          aria-labelledby={showLabel ? labelId : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          readOnly={saving}
          aria-busy={saving || undefined}
          onChange={(e) => {
            setDraft(e.target.value);
            if (error) setError(validate?.(e.target.value));
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              if (!saving) cancel();
            } else if (e.key === "Enter" && (!multiline || e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              void confirm();
            }
          }}
        />
        {!hideActions && (
          <div className="nv-inline-edit__actions">
            <button type="button" className="nv-inline-edit__action" aria-label={tr("Confirm")} aria-disabled={saving || undefined} onClick={() => void confirm()}>
              <Icon name={saving ? "loader" : "check"} className={saving ? "nv-spin" : undefined} />
            </button>
            <button type="button" className="nv-inline-edit__action" aria-label={tr("Cancel")} aria-disabled={saving || undefined} onClick={() => !saving && cancel()}>
              <Icon name="close" />
            </button>
          </div>
        )}
      </div>
      {error && (
        <p id={errorId} className="nv-inline-edit__error" role="alert">
          <Icon name="alert-circle" />
          {error}
        </p>
      )}
    </div>
  );
}
