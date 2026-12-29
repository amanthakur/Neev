"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode, type MouseEvent } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { arrowKey, useControllable, useIsoLayoutEffect } from "../lib/hooks.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { ActionList } from "./action-list.tsx";
import { Button } from "./button.tsx";
import { Dialog, DialogContent } from "./dialog.tsx";
import { Popup } from "./overlays.tsx";
import { Spinner } from "./progress.tsx";
import type { ModelOption } from "../ai/assistant.tsx";

/* ---------- Settings modal ---------- */

export type SettingsSection = { id: string; label: string; icon?: IconSource; content: ReactNode };

export type SettingsModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sections: SettingsSection[];
  title?: string;
  section?: string;
  defaultSection?: string;
  onSectionChange?: (id: string) => void;
  className?: string;
};

/** Settings in a dialog: sections down the side, the chosen one beside them. On a phone the list
 *  and the section take turns, with a back button. Each section saves on its own. */
export function SettingsModal({ open, onOpenChange, sections, title: titleProp, section, defaultSection, onSectionChange, className }: SettingsModalProps) {
  const tr = useLabels();
  const title = titleProp === undefined ? tr("Settings") : titleProp;
  const id = useId();
  const [current, setCurrent] = useControllable(section, defaultSection ?? sections[0]?.id ?? "", onSectionChange);
  const [showList, setShowList] = useState(true);
  const tabs = useRef<HTMLDivElement>(null);
  const active = sections.find((s) => s.id === current) ?? sections[0];

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = sections.findIndex((s) => s.id === current);
    const go: Record<string, number> = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: sections.length - 1 };
    if (!(e.key in go)) return;
    e.preventDefault();
    const next = sections[(go[e.key] + sections.length) % sections.length];
    setCurrent(next.id);
    tabs.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(next.id)}"]`)?.focus();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={title} size="xl" className={cx("nv-settings-modal", className)} data-view={showList ? "list" : "section"}>
        <div className="nv-settings-modal__body">
          <div ref={tabs} role="tablist" aria-orientation="vertical" aria-label={title} className="nv-settings-modal__nav" onKeyDown={onKeyDown}>
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                data-id={s.id}
                id={`${id}-tab-${s.id}`}
                aria-selected={s.id === active?.id}
                aria-controls={`${id}-panel`}
                tabIndex={s.id === active?.id ? 0 : -1}
                className="nv-settings-modal__tab"
                onClick={() => {
                  setCurrent(s.id);
                  setShowList(false);
                }}
              >
                {s.icon && <Icon name={s.icon} />}
                <span>{s.label}</span>
                <Icon name="chevron-right" className="nv-settings-modal__more" />
              </button>
            ))}
          </div>
          {active && (
            <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active.id}`} className="nv-settings-modal__panel" tabIndex={0}>
              <div className="nv-settings-modal__head">
                <Button variant="ghost" size="icon-sm" icon="chevron-left" aria-label={tr("Back to {title}", { title: title.toLowerCase() })} className="nv-settings-modal__back" onClick={() => setShowList(true)} />
                <h3>{active.label}</h3>
              </div>
              {active.content}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ---------- Event calendar ---------- */

export type CalendarEvent = {
  id: string;
  title: string;
  /** ISO date ("2026-12-18") for all day, or date and time ("2026-12-18T10:30"). */
  start: string;
  end?: string;
  tone?: "accent" | "success" | "warning" | "danger" | "neutral";
};

export type EventCalendarProps = {
  events: CalendarEvent[];
  /** The month shown, as "2026-12". */
  month?: string;
  defaultMonth?: string;
  onMonthChange?: (month: string) => void;
  /** The day whose events are listed under the grid, as "2026-12-18". */
  selected?: string;
  defaultSelected?: string;
  onSelect?: (day: string) => void;
  onEventClick?: (event: CalendarEvent) => void;
  /** 0 for Sunday, 1 for Monday. */
  weekStartsOn?: 0 | 1;
  locale?: string;
  /** Events shown in a day before “+2 more”. */
  maxPerDay?: number;
  className?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");
const isoDay = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** A month of events: a grid on wide screens and dots on phones, with the chosen day's events
 *  listed below. Arrow keys move between days. */
export function EventCalendar({ events, month, defaultMonth, onMonthChange, selected, defaultSelected, onSelect, onEventClick, weekStartsOn = 1, locale, maxPerDay = 2, className }: EventCalendarProps) {
  const tr = useLabels();
  const id = useId();
  const [shown, setShown] = useControllable(month, defaultMonth ?? today().slice(0, 7), onMonthChange);
  const [day, setDay] = useControllable(selected, defaultSelected ?? today(), onSelect);
  const grid = useRef<HTMLTableElement>(null);
  const moved = useRef(false);

  const [y, m] = shown.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const lead = (first.getUTCDay() - weekStartsOn + 7) % 7;
  const start = new Date(Date.UTC(y, m - 1, 1 - lead));
  const days = Array.from({ length: 42 }, (_, i) => new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + i)));
  const weeks = Array.from({ length: 6 }, (_, w) => days.slice(w * 7, w * 7 + 7)).filter((w, i) => i < 5 || w.some((d) => d.getUTCMonth() === m - 1));
  const byDay = new Map<string, CalendarEvent[]>();
  for (const e of [...events].sort((a, b) => a.start.localeCompare(b.start))) {
    const k = e.start.slice(0, 10);
    byDay.set(k, [...(byDay.get(k) ?? []), e]);
  }
  const title = first.toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  const long = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const time = (e: CalendarEvent) => (e.start.length > 10 ? new Date(e.start).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" }) : tr("All day"));
  const shift = (by: number) => {
    const d = new Date(Date.UTC(y, m - 1 + by, 1));
    setShown(`${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`);
  };
  const pick = (iso: string) => {
    setDay(iso);
    if (iso.slice(0, 7) !== shown) setShown(iso.slice(0, 7));
  };

  useIsoLayoutEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus();
  }, [day, shown]);

  const onKeyDown = (e: KeyboardEvent<HTMLTableElement>) => {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const key = arrowKey(e);
    if (!(key in steps) || !(e.target as HTMLElement).dataset.day) return;
    e.preventDefault();
    const d = new Date(`${day}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + steps[key]);
    moved.current = true;
    pick(isoDay(d));
  };

  const list = byDay.get(day) ?? [];
  const weekdays = days.slice(0, 7).map((d) => [d.toLocaleDateString(locale, { weekday: "short", timeZone: "UTC" }), d.toLocaleDateString(locale, { weekday: "long", timeZone: "UTC" })]);

  return (
    <section className={cx("nv-event-cal", className)} aria-labelledby={`${id}-title`}>
      <header className="nv-event-cal__head">
        <h3 id={`${id}-title`} aria-live="polite">
          {title}
        </h3>
        <div className="nv-event-cal__nav">
          <Button size="sm" onClick={() => pick(today())}>
            {tr("Today")}
          </Button>
          <Button size="icon-sm" variant="ghost" icon="chevron-left" aria-label={tr("Previous month")} onClick={() => shift(-1)} />
          <Button size="icon-sm" variant="ghost" icon="chevron-right" aria-label={tr("Next month")} onClick={() => shift(1)} />
        </div>
      </header>
      <table ref={grid} className="nv-event-cal__grid" aria-labelledby={`${id}-title`} onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {weekdays.map(([short, full]) => (
              <th key={full} scope="col" abbr={full}>
                {short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((w, wi) => (
            <tr key={wi}>
              {w.map((d) => {
                const iso = isoDay(d);
                const evs = byDay.get(iso) ?? [];
                const extra = evs.length - maxPerDay;
                return (
                  <td key={iso} data-out={d.getUTCMonth() !== m - 1 || undefined} data-today={iso === today() || undefined} data-selected={iso === day || undefined}>
                    <button
                      type="button"
                      className="nv-event-cal__day"
                      data-day={iso}
                      tabIndex={iso === day ? 0 : -1}
                      aria-label={evs.length === 0 ? long(iso) : evs.length === 1 ? tr("{date}, 1 event", { date: long(iso) }) : tr("{date}, {count} events", { date: long(iso), count: evs.length })}
                      aria-pressed={iso === day}
                      onClick={() => pick(iso)}
                    >
                      {d.getUTCDate()}
                    </button>
                    {evs.length > 0 && (
                      <ul className="nv-event-cal__events" aria-hidden="true">
                        {evs.slice(0, maxPerDay).map((e) => (
                          <li key={e.id} data-tone={e.tone ?? "accent"}>
                            {e.title}
                          </li>
                        ))}
                        {extra > 0 && <li className="nv-event-cal__more">+{extra} {tr("more")}</li>}
                      </ul>
                    )}
                    {evs.length > 0 && <span className="nv-event-cal__dots" aria-hidden="true" data-count={Math.min(3, evs.length)} />}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="nv-event-cal__agenda">
        <h4>{long(day)}</h4>
        {list.length ? (
          <ul>
            {list.map((e) => (
              <li key={e.id} data-tone={e.tone ?? "accent"}>
                <span className="nv-event-cal__time">{time(e)}</span>
                {onEventClick ? (
                  <button type="button" onClick={() => onEventClick(e)}>
                    {e.title}
                  </button>
                ) : (
                  <span>{e.title}</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="nv-event-cal__empty">{tr("Nothing planned.")}</p>
        )}
      </div>
    </section>
  );
}

/* ---------- Data grid ---------- */

export type DataGridColumn<T> = {
  key: keyof T & string;
  label: string;
  type?: "text" | "number" | "select";
  /** Choices for a select column. */
  options?: string[];
  editable?: boolean;
  width?: string;
  align?: "start" | "end";
  format?: (value: T[keyof T]) => string;
  /** Return a message to refuse a value, or nothing to accept it. */
  validate?: (value: string) => string | void;
};

export type DataGridProps<T extends { id: string }> = {
  columns: DataGridColumn<T>[];
  rows: T[];
  /** Called with the new rows after each edit. */
  onRowsChange: (rows: T[]) => void;
  label: string;
  className?: string;
};

/** A table people edit in place, like a small spreadsheet. Arrow keys move between cells; Enter
 *  or typing starts an edit, Enter saves and moves down, Tab saves and moves right, Escape cancels. */
export function DataGrid<T extends { id: string }>({ columns, rows, onRowsChange, label, className }: DataGridProps<T>) {
  const errorId = useId();
  const [at, setAt] = useState<[number, number]>([0, 0]);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const table = useRef<HTMLTableElement>(null);
  const focusNext = useRef(false);

  useIsoLayoutEffect(() => {
    if (!focusNext.current || editing !== null) return;
    focusNext.current = false;
    table.current?.querySelector<HTMLElement>(`[data-cell="${at[0]}-${at[1]}"]`)?.focus();
  }, [at, editing]);

  const move = (r: number, c: number) => {
    focusNext.current = true;
    setAt([Math.max(0, Math.min(rows.length - 1, r)), Math.max(0, Math.min(columns.length - 1, c))]);
  };
  const begin = (seed?: string) => {
    const col = columns[at[1]];
    if (!col.editable) return;
    setError(null);
    setEditing(seed ?? String(rows[at[0]][col.key] ?? ""));
  };
  const commit = (then: [number, number]) => {
    const col = columns[at[1]];
    const msg = col.validate?.(editing ?? "");
    if (msg) {
      setError(msg);
      return;
    }
    const value = col.type === "number" ? Number(editing) : editing;
    onRowsChange(rows.map((row, i) => (i === at[0] ? { ...row, [col.key]: value } : row)));
    setEditing(null);
    move(...then);
  };

  const onCellKey = (e: KeyboardEvent<HTMLTableCellElement>) => {
    if (editing !== null) return;
    const [r, c] = at;
    const go: Record<string, [number, number]> = { ArrowDown: [r + 1, c], ArrowUp: [r - 1, c], ArrowLeft: [r, c - 1], ArrowRight: [r, c + 1], Home: [r, 0], End: [r, columns.length - 1] };
    const key = arrowKey(e);
    if (key in go) {
      e.preventDefault();
      move(...go[key]);
    } else if (e.key === "Enter" || e.key === "F2") {
      e.preventDefault();
      begin();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && columns[c].type !== "select") {
      e.preventDefault();
      begin(e.key);
    }
  };
  const onEditKey = (e: KeyboardEvent<HTMLInputElement | HTMLSelectElement>) => {
    const [r, c] = at;
    if (e.key === "Enter") {
      e.preventDefault();
      commit([r + 1 < rows.length ? r + 1 : r, c]);
    } else if (e.key === "Tab") {
      e.preventDefault();
      commit([r, e.shiftKey ? c - 1 : c + 1]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setEditing(null);
      setError(null);
      focusNext.current = true;
      setAt([r, c]);
    }
  };

  return (
    <div className={cx("nv-data-grid", className)}>
      <table ref={table} role="grid" aria-label={label} aria-rowcount={rows.length + 1} aria-colcount={columns.length}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} scope="col" style={{ width: col.width }} data-align={col.align}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={row.id}>
              {columns.map((col, c) => {
                const on = at[0] === r && at[1] === c;
                const value = row[col.key];
                const text = col.format ? col.format(value) : String(value ?? "");
                return (
                  <td
                    key={col.key}
                    role="gridcell"
                    data-cell={`${r}-${c}`}
                    data-align={col.align}
                    data-active={on || undefined}
                    data-readonly={!col.editable || undefined}
                    aria-readonly={!col.editable || undefined}
                    tabIndex={on && editing === null ? 0 : -1}
                    onClick={() => {
                      if (editing !== null && !on) commit([r, c]);
                      else setAt([r, c]);
                    }}
                    onDoubleClick={() => {
                      setAt([r, c]);
                      if (col.editable) {
                        setError(null);
                        setEditing(String(value ?? ""));
                      }
                    }}
                    onKeyDown={onCellKey}
                  >
                    {on && editing !== null ? (
                      col.type === "select" ? (
                        <select autoFocus className="nv-data-grid__edit" aria-label={col.label} value={editing} onChange={(e) => setEditing(e.target.value)} onKeyDown={onEditKey} onBlur={() => commit([r, c])}>
                          {col.options?.map((o) => (
                            <option key={o}>{o}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                            autoFocus
                          className="nv-data-grid__edit"
                          aria-label={col.label}
                          aria-invalid={!!error || undefined}
                          aria-describedby={error ? errorId : undefined}
                          inputMode={col.type === "number" ? "decimal" : undefined}
                          value={editing}
                          onChange={(e) => {
                            setEditing(e.target.value);
                            setError(null);
                          }}
                          onKeyDown={onEditKey}
                          onBlur={() => !error && commit([r, c])}
                        />
                      )
                    ) : (
                      text
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="nv-data-grid__status" role="status" id={errorId}>
        {error}
      </p>
    </div>
  );
}

/* ---------- Social sign-in button ---------- */

export type SocialButtonProps = {
  /** The provider's name, as it brands itself: “Google”, “GitHub”. */
  provider: string;
  /** The provider's own mark, from their brand kit. Neev ships no logos. */
  icon?: ReactNode;
  /** The words before the name. */
  action?: string;
  onClick?: () => void;
  href?: string;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
};

/** “Continue with Google”, full width, with the provider's mark. Use the mark and colours the
 *  provider's brand rules give you; Neev only draws the button. */
export function SocialButton({ provider, icon, action: actionProp, onClick, href, loading, disabled, className }: SocialButtonProps) {
  const tr = useLabels();
  const action = actionProp === undefined ? tr("Continue with") : actionProp;
  const inner = (
    <>
      {(icon || loading) && (
        <span className="nv-social-button__mark" aria-hidden="true">
          {loading ? <Spinner size="sm" label={tr("Signing in with {provider}", { provider })} /> : icon}
        </span>
      )}
      <span>{`${action} ${provider}`}</span>
    </>
  );
  const press = (e: MouseEvent) => (loading ? e.preventDefault() : onClick?.());
  return href && !disabled ? (
    <a className={cx("nv-social-button", className)} href={href} onClick={press} aria-disabled={loading || undefined} aria-busy={loading || undefined}>
      {inner}
    </a>
  ) : (
    <button type="button" className={cx("nv-social-button", className)} onClick={press} disabled={disabled} aria-disabled={loading || undefined} aria-busy={loading || undefined}>
      {inner}
    </button>
  );
}

/* ---------- Composer panel, model picker and tool toggle ---------- */

export type ComposerPanelProps = {
  title: ReactNode;
  icon?: IconSource;
  children: ReactNode;
  /** Buttons at the end of the title row. */
  actions?: ReactNode;
  onClose?: () => void;
  className?: string;
};

/** A panel that sits on top of a ChatComposer, joined to it: files in context, a plan to approve,
 *  a reply being quoted. Put it right before the composer. */
export function ComposerPanel({ title, icon, children, actions, onClose, className }: ComposerPanelProps) {
  const tr = useLabels();
  const id = useId();
  return (
    <section className={cx("nv-composer-panel", className)} aria-labelledby={id}>
      <header className="nv-composer-panel__head">
        {icon && <Icon name={icon} />}
        <h3 id={id}>{title}</h3>
        {actions}
        {onClose && <Button variant="ghost" size="icon-xs" icon="close" aria-label={tr("Close panel")} onClick={onClose} />}
      </header>
      <div className="nv-composer-panel__body">{children}</div>
    </section>
  );
}


export type ModelPickerProps = {
  models: ModelOption[];
  value: string;
  onChange: (id: string) => void;
  /** Names the picker. */
  label?: string;
  className?: string;
};

/** Picks the model for the next message. Each option says what it's good at, so people choose by
 *  the task, not by the name. */
export function ModelPicker({ models, value, onChange, label: labelProp, className }: ModelPickerProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Model") : labelProp;
  const current = models.find((m) => m.id === value);
  return (
    <Popup
      label={label}
      className={cx("nv-model-picker", className)}
      trigger={(p) => (
        <Button {...p} variant="ghost" size="sm" iconEnd="chevron-down" aria-label={`${label}: ${current?.label ?? "none"}`}>
          {current?.label ?? label}
        </Button>
      )}
    >
      {(close) => (
        <ActionList
          label={label}
          selectionMode="single"
          selected={[value]}
          onSelectedChange={(ids) => {
            if (ids[0]) onChange(ids[0]);
            close();
          }}
          items={models.map((m) => ({ id: m.id, label: m.label, description: m.description, disabled: m.disabled, trailing: m.badge ? <span className="nv-model-picker__badge">{m.badge}</span> : undefined }))}
        />
      )}
    </Popup>
  );
}

export type ComposerToolProps = {
  label: string;
  icon: IconSource;
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
  disabled?: boolean;
  className?: string;
};

/** A tool people switch on for the next message, like Web search or Think longer. Goes in
 *  ChatComposer's tools slot. */
export function ComposerTool({ label, icon, pressed, onPressedChange, disabled, className }: ComposerToolProps) {
  return (
    <button type="button" className={cx("nv-composer-tool", className)} aria-pressed={pressed} disabled={disabled} onClick={() => onPressedChange(!pressed)}>
      <Icon name={icon} />
      <span>{label}</span>
    </button>
  );
}
