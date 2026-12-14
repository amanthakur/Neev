"use client";

import { cloneElement, useId, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";

/** A form of sections. On wide screens each section puts its title and description on the left. */
export function FormLayout({ className, ...props }: ComponentProps<"form">) {
  return <form noValidate className={cx("nv-form", className)} {...props} />;
}

/** A group of fields with a title. The title names the group for screen readers too. */
export function FormSection({
  title,
  description,
  className,
  children,
  ...props
}: Omit<ComponentProps<"fieldset">, "title"> & { title: ReactNode; description?: ReactNode }) {
  const id = useId();
  return (
    <fieldset className={cx("nv-form__section", className)} aria-describedby={description ? `${id}-d` : undefined} {...props}>
      <legend className="nv-sr-only">{title}</legend>
      <div className="nv-form__intro" aria-hidden="true">
        <p className="nv-form__title">{title}</p>
        {description && <p className="nv-form__description">{description}</p>}
      </div>
      {description && (
        <p id={`${id}-d`} className="nv-sr-only">
          {description}
        </p>
      )}
      <div className="nv-form__fields">{children}</div>
    </fieldset>
  );
}

type ControlProps = { id?: string; "aria-describedby"?: string; "aria-invalid"?: boolean | "true" | "false" };

export type FieldProps = {
  label: ReactNode;
  /** Help that stays visible under the control. */
  description?: ReactNode;
  /** When set, the control is marked invalid and this message is read with it. Say how to fix it. */
  error?: ReactNode;
  /** Span both columns. */
  wide?: boolean;
  className?: string;
  /** One control: Input, Textarea, Select, Switch… It receives id, aria-describedby and aria-invalid. */
  children: ReactElement<ControlProps>;
};

/** Connects a label, help text and an error message to one control. */
export function Field({ label, description, error, wide, className, children }: FieldProps) {
  const id = useId();
  const ids = [description && `${id}-d`, error && `${id}-e`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cx("nv-form__field", className)} data-wide={wide || undefined}>
      <label className="nv-label" htmlFor={id}>
        {label}
      </label>
      {cloneElement(children, { id, "aria-describedby": ids, "aria-invalid": error ? true : undefined })}
      {description && (
        <p id={`${id}-d`} className="nv-form__help">
          {description}
        </p>
      )}
      {error && (
        <p id={`${id}-e`} className="nv-form__error">
          {error}
        </p>
      )}
    </div>
  );
}

/** The buttons at the end of a form. Put the primary action last so it sits on the right. */
export function FormActions({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("nv-form__actions", className)} {...props} />;
}
