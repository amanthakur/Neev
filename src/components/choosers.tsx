"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useSlide } from "../lib/motion.ts";
import { useControllable } from "../lib/hooks.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { ActionList, type ActionListItem } from "./action-list.tsx";
import { Button } from "./button.tsx";
import type { ControlSize } from "./field.tsx";
import { Popup } from "./overlays.tsx";

/* ---------- Segmented control ---------- */

export type SegmentedOption = { value: string; label: string; icon?: IconSource; disabled?: boolean };

export type SegmentedControlProps = {
  options: SegmentedOption[];
  /** Names the group, like "View". */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: ControlSize;
  /** Show only icons. Each option's label is still said and shown as a tooltip. */
  iconOnly?: boolean;
  /** Stretch to the width of its container, with equal segments. */
  fullWidth?: boolean;
  className?: string;
};

/** Two to five options side by side, one chosen, that change how something is shown: List or
 *  Board, Day or Week. For moving between pages of content, use Tabs. */
export function SegmentedControl({ options, label, value, defaultValue, onValueChange, size, iconOnly, fullWidth, className }: SegmentedControlProps) {
  const [current, setCurrent] = useControllable(value, defaultValue ?? options[0]?.value ?? "", onValueChange);
  const ref = useSlide<HTMLDivElement>(current);
  return (
    <div ref={ref} role="group" aria-label={label} className={cx("nv-segmented", className)} data-size={size} data-full={fullWidth ? "" : undefined}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={current === o.value}
          aria-label={iconOnly ? o.label : undefined}
          title={iconOnly ? o.label : undefined}
          disabled={o.disabled}
          onClick={() => setCurrent(o.value)}
        >
          {o.icon && <Icon name={o.icon} />}
          {!iconOnly && <span>{o.label}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------- Select panel ---------- */

export type SelectPanelItem = Pick<ActionListItem, "id" | "label" | "description" | "leading" | "disabled">;

export type SelectPanelProps = {
  items: SelectPanelItem[];
  /** The panel's title and the button's text, like "Labels". */
  title: string;
  selected: string[];
  onSelectedChange: (ids: string[]) => void;
  /** single picks one and closes. multiple keeps a draft until Apply. */
  selectionMode?: "single" | "multiple";
  /** Hint in the search box. */
  placeholder?: string;
  /** Shown when the search finds nothing. */
  empty?: (query: string) => ReactNode;
  /** Replace the button. Spread the props onto your own Button. */
  renderTrigger?: Parameters<typeof Popup>[0]["trigger"];
  className?: string;
};

/** A button that opens a searchable list to pick one or several items, like labels or people.
 *  With multiple, choices apply only when people press Apply, so a stray click changes nothing. */
export function SelectPanel({ items, title, selected, onSelectedChange, selectionMode = "multiple", placeholder: placeholderProp, empty: emptyProp, renderTrigger, className }: SelectPanelProps) {
  const tr = useLabels();
  const placeholder = placeholderProp === undefined ? tr("Filter") : placeholderProp;
  const empty = emptyProp ?? ((q) => tr("Nothing matches “{q}”.", { q }));
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState(selected);
  const list = useRef<HTMLDivElement>(null);
  const shown = items.filter((i) => i.label.toLowerCase().includes(query.trim().toLowerCase()));
  const count = selected.length;

  const change = (next: boolean) => {
    setOpen(next);
    if (next) {
      setDraft(selected);
      setQuery("");
    }
  };
  const toList = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      list.current?.querySelector<HTMLElement>('[role="option"]:not([aria-disabled="true"])')?.focus();
    }
  };

  return (
    <Popup
      label={title}
      open={open}
      onOpenChange={change}
      className={cx("nv-select-panel", className)}
      trigger={
        renderTrigger ??
        ((p) => (
          <Button {...p} iconEnd="chevron-down">
            {title}
            {count > 0 && <span className="nv-select-panel__count">{selectionMode === "single" ? items.find((i) => i.id === selected[0])?.label : count}</span>}
          </Button>
        ))
      }
    >
      {(close) => (
        <>
          <div className="nv-select-panel__head">
            <p className="nv-select-panel__title">{title}</p>
            <input
              type="search"
              className="nv-field"
              data-size="sm"
              aria-label={tr("Filter {title}", { title: title.toLowerCase() })}
              placeholder={placeholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={toList}
            />
          </div>
          <div ref={list} className="nv-select-panel__list">
            {shown.length ? (
              <ActionList
                label={title}
                selectionMode={selectionMode}
                items={shown}
                selected={selectionMode === "single" ? selected : draft}
                onSelectedChange={(ids) => {
                  if (selectionMode === "single") {
                    onSelectedChange(ids);
                    close();
                  } else setDraft(ids);
                }}
              />
            ) : (
              <p className="nv-select-panel__empty" role="status">
                {empty(query)}
              </p>
            )}
          </div>
          {selectionMode === "multiple" && (
            <div className="nv-select-panel__foot">
              <Button size="sm" variant="ghost" onClick={close}>
                {tr("Cancel")}
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  onSelectedChange(draft);
                  close();
                }}
              >
                {tr("Apply")}
              </Button>
            </div>
          )}
        </>
      )}
    </Popup>
  );
}

/* ---------- Token input ---------- */

export type TokenInputProps = {
  /** The tokens so far. You own the list. */
  tokens: { id: string; label: string }[];
  /** Called with trimmed text when people press Enter or type a comma. Return false to refuse it. */
  onAdd: (text: string) => boolean | void;
  onRemove: (id: string) => void;
  /** Names the field. Pair it with a visible Label through id, or pass aria-label. */
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  placeholder?: string;
  size?: ControlSize;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
};

/** A text field that turns what people type into removable tokens: email addresses, tags,
 *  keywords. Enter or a comma adds one; Backspace in an empty field removes the last. */
export function TokenInput({ tokens, onAdd, onRemove, id, placeholder, size, disabled, invalid, className, ...aria }: TokenInputProps) {
  const tr = useLabels();
  const own = useId();
  const inputId = id ?? own;
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const add = () => {
    const value = text.trim().replace(/,$/, "").trim();
    if (!value) return;
    if (onAdd(value) !== false) setText("");
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add();
    } else if (e.key === "Backspace" && !text && tokens.length) {
      onRemove(tokens[tokens.length - 1].id);
    }
  };

  return (
    // A press anywhere in the box puts the cursor in the field; the field itself is the keyboard target.
    <div className={cx("nv-token-input", className)} data-size={size} data-invalid={invalid ? "" : undefined} data-disabled={disabled ? "" : undefined} onClick={() => input.current?.focus()}>
      {tokens.length > 0 && (
        <ul className="nv-token-input__tokens" aria-label={tr("Added")}>
          {tokens.map((t) => (
            <li key={t.id} className="nv-token-input__token">
              <span>{t.label}</span>
              <button
                type="button"
                aria-label={tr("Remove {label}", { label: t.label })}
                disabled={disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(t.id);
                  input.current?.focus();
                }}
              >
                <Icon name="close" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        ref={input}
        id={inputId}
        className="nv-token-input__field"
        value={text}
        placeholder={tokens.length ? undefined : placeholder}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        {...aria}
      />
    </div>
  );
}
