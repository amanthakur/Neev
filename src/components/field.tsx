import type { ComponentProps } from "react";
import { cx } from "../lib/cx.ts";
import { Icon, type IconName } from "../lib/icons.tsx";

/** Names a form control. Point `htmlFor` at the control's id. */
export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cx("nv-label", className)} {...props} />;
}

export type InputProps = ComponentProps<"input"> & {
  /** An icon inside the field, at the start. */
  icon?: IconName;
};

/** A single-line text field. Set aria-invalid and show a message when the value is wrong. */
export function Input({ className, icon, type = "text", ...props }: InputProps) {
  const input = <input type={type} className={cx("nv-field", !icon && className)} {...props} />;
  if (!icon) return input;
  return (
    <span className={cx("nv-field-wrap", className)}>
      <Icon name={icon} />
      {input}
    </span>
  );
}

/** A multi-line text field that grows with its content, then scrolls. */
export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cx("nv-field", "nv-textarea", className)} {...props} />;
}

export type SelectProps = Omit<ComponentProps<"select">, "size"> & { size?: "sm" | "md" };

/** The browser's own select, styled. It is the most accessible choice and works best on phones.
 *  Put <option> elements inside. */
export function Select({ className, size = "md", children, ...props }: SelectProps) {
  return (
    <span className={cx("nv-select", className)} data-size={size}>
      <select className="nv-field" {...props}>
        {children}
      </select>
      <Icon name="chevron-down" />
    </span>
  );
}
