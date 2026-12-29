"use client";

import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useControllable, useFloating, useIsoLayoutEffect, useOutsidePress } from "../lib/hooks.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";

export type ComboboxOption = {
  value: string;
  label: string;
  /** A second line under the label. */
  description?: string;
  icon?: IconSource;
  /** Options with the same group are listed together under that heading. */
  group?: string;
  disabled?: boolean;
};

type Common = {
  id?: string;
  /** Submitted with forms: one hidden input per selected value. */
  name?: string;
  options: ComboboxOption[];
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  /** A clear button that empties the field. */
  clearable?: boolean;
  /** Called as people type. Use it to load options from a server; Neev stops filtering then. */
  onSearch?: (query: string) => void;
  /** Shows a loading row while results arrive. */
  loading?: boolean;
  /** What to say when nothing matches. */
  noOptionsMessage?: (query: string) => ReactNode;
  "aria-describedby"?: string;
  /** Same as `invalid`; the Field component sets it. */
  "aria-invalid"?: boolean | "true" | "false";
  "aria-labelledby"?: string;
  className?: string;
};

export type ComboboxProps = Common &
  (
    | { multiple?: false; value?: string | null; defaultValue?: string | null; onChange?: (value: string | null) => void }
    | { multiple: true; value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void }
  );

/** A select people can type into, to search long lists. With `multiple`, picks show as tags in the
 *  field and Backspace removes the last one. For a short list with no search, the native Select is
 *  simpler and works better on phones. */
export function Combobox(props: ComboboxProps) {
  const tr = useLabels();
  const {
    id,
    name,
    options,
    placeholder = tr("Choose…"),
    disabled,
    required,
    clearable,
    onSearch,
    loading,
    noOptionsMessage = (q: string) => (q ? tr("Nothing matches “{q}”", { q }) : tr("No options")),
    className,
  } = props;
  const invalid = props.invalid || props["aria-invalid"] === true || props["aria-invalid"] === "true";
  const multiple = props.multiple === true;
  const [selected, setSelected] = useControllable<string[]>(
    props.value === undefined ? undefined : multiple ? (props.value as string[]) : props.value ? [props.value as string] : [],
    multiple ? ((props.defaultValue as string[] | undefined) ?? []) : props.defaultValue ? [props.defaultValue as string] : [],
    (next) => (multiple ? (props.onChange as ((v: string[]) => void) | undefined)?.(next) : (props.onChange as ((v: string | null) => void) | undefined)?.(next[0] ?? null)),
  );
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const shell = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const listId = useId();
  const liveId = useId();
  const pos = useFloating(open, shell, popup, { align: "start" });
  useOutsidePress(open, [popup, shell], () => close());

  const byValue = useMemo(() => new Map(options.map((o) => [o.value, o])), [options]);
  const q = query.trim().toLowerCase();
  const filtered = onSearch || !q ? options : options.filter((o) => `${o.label} ${o.description ?? ""}`.toLowerCase().includes(q));
  const pickable = filtered.filter((o) => !o.disabled);
  const current = pickable[active];

  const groups = useMemo(() => {
    const out: { name?: string; items: ComboboxOption[] }[] = [];
    for (const o of filtered) {
      const last = out[out.length - 1];
      if (last && last.name === o.group) last.items.push(o);
      else out.push({ name: o.group, items: [o] });
    }
    return out;
  }, [filtered]);

  useIsoLayoutEffect(() => {
    if (!open || !current) return;
    document.getElementById(`${listId}-${current.value}`)?.scrollIntoView?.({ block: "nearest" });
  }, [open, current, listId]);

  function close() {
    setOpen(false);
    setQuery("");
    onSearch?.("");
  }

  const toggle = (o: ComboboxOption) => {
    if (o.disabled) return;
    if (multiple) {
      setSelected(selected.includes(o.value) ? selected.filter((v) => v !== o.value) : [...selected, o.value]);
      setQuery("");
      onSearch?.("");
    } else {
      setSelected([o.value]);
      close();
    }
    input.current?.focus();
  };

  const single = !multiple ? byValue.get(selected[0] ?? "") : undefined;
  const announce = open ? (loading ? tr("Loading") : `${pickable.length} ${pickable.length === 1 ? "option" : "options"}`) : "";

  return (
    <div className={cx("nv-picker nv-combobox", className)} data-invalid={invalid ? "" : undefined} data-disabled={disabled ? "" : undefined} data-multiple={multiple ? "" : undefined}>
      <div
        ref={shell}
        className="nv-picker__field"
        onPointerDown={(e) => {
          if (disabled || e.target === input.current || (e.target as HTMLElement).closest("button")) return;
          e.preventDefault();
          input.current?.focus();
          setOpen((o) => !o);
        }}
      >
        {multiple && selected.length > 0 && (
          <ul className="nv-combobox__tags" aria-label={tr("Selected")}>
            {selected.map((v) => (
              <li key={v} className="nv-combobox__tag">
                <span>{byValue.get(v)?.label ?? v}</span>
                <button type="button" aria-label={tr("Remove {label}", { label: byValue.get(v)?.label ?? v })} disabled={disabled} onClick={() => setSelected(selected.filter((x) => x !== v))}>
                  <Icon name="close" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {single?.icon && <Icon name={single.icon} className="nv-combobox__lead" />}
        <input
          ref={input}
          id={id}
          role="combobox"
          className="nv-picker__input"
          value={query || (open ? "" : (single?.label ?? ""))}
          placeholder={single && open ? single.label : multiple && selected.length ? "" : placeholder}
          disabled={disabled}
          required={required && selected.length === 0}
          aria-invalid={invalid || undefined}
          aria-describedby={cx(props["aria-describedby"], liveId) || undefined}
          aria-labelledby={props["aria-labelledby"]}
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={`${listId}-popup`}
          aria-activedescendant={open && current ? `${listId}-${current.value}` : undefined}
          autoComplete="off"
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
            onSearch?.(e.target.value);
          }}
          onClick={() => setOpen(true)}
          onBlur={(e) => {
            if (popup.current?.contains(e.relatedTarget as Node) || shell.current?.contains(e.relatedTarget as Node)) return;
            close();
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              if (!open) {
                setOpen(true);
                const i = pickable.findIndex((o) => o.value === selected[0]);
                setActive(Math.max(0, i));
                return;
              }
              const dir = e.key === "ArrowDown" ? 1 : -1;
              setActive((i) => Math.min(pickable.length - 1, Math.max(0, i + dir)));
            } else if (e.key === "Home" && open) {
              e.preventDefault();
              setActive(0);
            } else if (e.key === "End" && open) {
              e.preventDefault();
              setActive(pickable.length - 1);
            } else if (e.key === "Enter" && open && current) {
              e.preventDefault();
              toggle(current);
            } else if (e.key === "Escape") {
              if (open) {
                e.preventDefault();
                close();
              } else if (clearable && selected.length) setSelected([]);
            } else if (e.key === "Backspace" && multiple && !query && selected.length) {
              setSelected(selected.slice(0, -1));
            } else if (e.key === "Tab" && open) {
              close();
            }
          }}
        />
        {clearable && selected.length > 0 && !disabled && (
          <button type="button" className="nv-picker__clear" aria-label={tr("Clear")} onClick={() => (setSelected([]), input.current?.focus())}>
            <Icon name="close" />
          </button>
        )}
        <span className="nv-picker__button" aria-hidden="true">
          <Icon name={loading ? "loader" : "chevron-down"} className={loading ? "nv-spin" : undefined} />
        </span>
        {name && (selected.length ? selected : [""]).map((v, i) => <input key={i} type="hidden" name={name} value={v} />)}
      </div>
      <span id={liveId} className="nv-sr-only" aria-live="polite">
        {announce}
      </span>
      <div ref={popup} id={`${listId}-popup`} popover="manual" className="nv-listbox nv-picker__popup" style={{ top: pos.top, left: pos.left, minWidth: shell.current?.offsetWidth }}>
        {open && (loading || filtered.length === 0) && <p className="nv-listbox__empty">{loading ? tr("Loading…") : noOptionsMessage(query)}</p>}
        {open && !loading && filtered.length > 0 && (
          <ul id={listId} role="listbox" aria-multiselectable={multiple || undefined} aria-label={tr("Options")}>
            {groups.map((g, gi) =>
              g.name ? (
                <li key={`${g.name}-${gi}`} role="presentation">
                  <p className="nv-listbox__group" id={`${listId}-g${gi}`} aria-hidden="true">
                    {g.name}
                  </p>
                  <ul role="group" aria-labelledby={`${listId}-g${gi}`} className="nv-listbox__groupitems">
                    {g.items.map((o) => (
                      <Option key={o.value} o={o} listId={listId} selected={selected.includes(o.value)} active={current?.value === o.value} multiple={multiple} onPick={toggle} onHover={() => setActive(pickable.indexOf(o))} />
                    ))}
                  </ul>
                </li>
              ) : (
                g.items.map((o) => (
                  <Option key={o.value} o={o} listId={listId} selected={selected.includes(o.value)} active={current?.value === o.value} multiple={multiple} onPick={toggle} onHover={() => setActive(pickable.indexOf(o))} />
                ))
              ),
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

function Option({
  o,
  listId,
  selected,
  active,
  multiple,
  onPick,
  onHover,
}: {
  o: ComboboxOption;
  listId: string;
  selected: boolean;
  active: boolean;
  multiple: boolean;
  onPick: (o: ComboboxOption) => void;
  onHover: () => void;
}) {
  return (
    <li
      id={`${listId}-${o.value}`}
      role="option"
      aria-selected={selected}
      aria-disabled={o.disabled || undefined}
      data-active={active ? "" : undefined}
      className="nv-listbox__option"
      onPointerDown={(e) => e.preventDefault()}
      onClick={() => onPick(o)}
      onPointerMove={() => !o.disabled && onHover()}
    >
      {multiple && (
        <span className="nv-listbox__check" aria-hidden="true">
          {selected && <Icon name="check" />}
        </span>
      )}
      {o.icon && <Icon name={o.icon} />}
      <span className="nv-listbox__text">
        <span className="nv-listbox__label">{o.label}</span>
        {o.description && <span className="nv-listbox__desc">{o.description}</span>}
      </span>
      {!multiple && selected && <Icon name="check" className="nv-listbox__tick" />}
    </li>
  );
}
