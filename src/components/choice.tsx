"use client";

import { createContext, useContext, useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useControllable } from "../lib/hooks.ts";
import { Icon } from "../lib/icons.tsx";

export type CheckboxProps = Omit<ComponentProps<"input">, "type"> & {
  /** Shows a dash: some, not all, of a group is selected. */
  indeterminate?: boolean;
  /** A label next to the box. Leave it out and use <Label htmlFor> when the layout needs it elsewhere. */
  label?: ReactNode;
};

/** A real checkbox, so it works in forms and with every screen reader. Brand-coloured when checked. */
export function Checkbox({ className, indeterminate = false, label, id, ...props }: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  const auto = useId();
  const inputId = id ?? auto;
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  const box = (
    <span className={cx("nv-checkbox", !label && className)}>
      <input ref={ref} id={inputId} type="checkbox" aria-checked={indeterminate ? "mixed" : undefined} {...props} />
      <Icon name="check" className="nv-checkbox__check" />
      <Icon name="minus" className="nv-checkbox__dash" />
    </span>
  );
  if (!label) return box;
  return (
    <label className={cx("nv-choice", className)} htmlFor={inputId}>
      {box}
      <span>{label}</span>
    </label>
  );
}

type RadioContext = { name: string; value: string; setValue: (v: string) => void; disabled?: boolean };
const RadioCtx = createContext<RadioContext | null>(null);

export type RadioGroupProps = Omit<ComponentProps<"fieldset">, "onChange" | "defaultValue"> & {
  /** Names the group. It is read before each option. */
  label: ReactNode;
  /** Hide the label visually but keep it for screen readers. */
  hideLabel?: boolean;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Lay options side by side. */
  orientation?: "vertical" | "horizontal";
};

/** A group of native radio buttons: arrow keys move between them, Tab leaves the group. */
export function RadioGroup({
  label,
  hideLabel,
  name,
  value,
  defaultValue = "",
  onValueChange,
  orientation = "vertical",
  disabled,
  className,
  children,
  ...props
}: RadioGroupProps) {
  const auto = useId();
  const [current, setValue] = useControllable(value, defaultValue, onValueChange);
  return (
    <RadioCtx.Provider value={{ name: name ?? auto, value: current, setValue, disabled }}>
      <fieldset className={cx("nv-radio-group", className)} data-orientation={orientation} disabled={disabled} {...props}>
        <legend className={hideLabel ? "nv-sr-only" : "nv-radio-group__legend"}>{label}</legend>
        <div className="nv-radio-group__options">{children}</div>
      </fieldset>
    </RadioCtx.Provider>
  );
}

export type RadioProps = Omit<ComponentProps<"input">, "type" | "name" | "checked" | "onChange"> & {
  value: string;
  label: ReactNode;
  /** A line of help under the label. */
  description?: ReactNode;
};

export function Radio({ value, label, description, className, id, ...props }: RadioProps) {
  const ctx = useContext(RadioCtx);
  if (!ctx) throw new Error("<Radio> must be inside <RadioGroup>.");
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <div className={cx("nv-choice", className)}>
      <span className="nv-radio">
        <input
          id={inputId}
          type="radio"
          name={ctx.name}
          value={value}
          checked={ctx.value === value}
          onChange={() => ctx.setValue(value)}
          aria-describedby={description ? `${inputId}-d` : undefined}
          {...props}
        />
      </span>
      <span className="nv-choice__text">
        <label htmlFor={inputId}>{label}</label>
        {description && (
          <span id={`${inputId}-d`} className="nv-choice__description">
            {description}
          </span>
        )}
      </span>
    </div>
  );
}

export type SwitchProps = Omit<ComponentProps<"button">, "onChange" | "value" | "defaultValue"> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Sends "on" with the form under this name while the switch is on. */
  name?: string;
  label?: ReactNode;
  size?: "sm" | "md";
};

/** For a setting that takes effect at once. Inside a form that is submitted, a Checkbox is clearer. */
export function Switch({ checked, defaultChecked = false, onCheckedChange, name, label, size = "md", className, id, ...props }: SwitchProps) {
  const auto = useId();
  const switchId = id ?? auto;
  const [on, setOn] = useControllable(checked, defaultChecked, onCheckedChange);
  const button = (
    <button
      id={switchId}
      type="button"
      role="switch"
      aria-checked={on}
      data-size={size}
      className={cx("nv-switch", !label && className)}
      onClick={() => setOn(!on)}
      {...props}
    >
      <span className="nv-switch__thumb" />
      {name && on && <input type="hidden" name={name} value="on" />}
    </button>
  );
  if (!label) return button;
  return (
    <span className={cx("nv-choice", "nv-choice--switch", className)}>
      <label htmlFor={switchId}>{label}</label>
      {button}
    </span>
  );
}
