import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { Icon, type IconName } from "../lib/icons.tsx";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "link";
export type ButtonSize = "sm" | "md" | "lg" | "icon" | "icon-sm";

type Common = {
  /** primary: the main action, a dark fill. secondary: everything else. ghost: quiet toolbar actions. danger: cannot be undone. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** An icon before the label. */
  icon?: IconName;
  /** An icon after the label. */
  iconEnd?: IconName;
  /** Shows a spinner, disables the button and tells screen readers it is busy. */
  loading?: boolean;
  children?: ReactNode;
};

export type ButtonProps = Common & ComponentProps<"button"> & { href?: undefined };
export type ButtonLinkProps = Common & ComponentProps<"a"> & { href: string };

/** A button, or a link styled as one when you pass `href`. Icon-only buttons need an aria-label. */
export function Button(props: ButtonProps | ButtonLinkProps) {
  const { variant = "secondary", size = "md", icon, iconEnd, loading = false, className, children, ...rest } = props;
  const inner = (
    <>
      {loading ? <Icon name="loader" className="nv-spin" /> : icon && <Icon name={icon} />}
      {children}
      {iconEnd && <Icon name={iconEnd} />}
    </>
  );
  const classes = cx("nv-button", className);
  if (rest.href !== undefined) {
    const anchor = rest as ComponentProps<"a">;
    return (
      <a {...anchor} className={classes} data-variant={variant} data-size={size}>
        {inner}
      </a>
    );
  }
  const { disabled, type = "button", ...button } = rest as ComponentProps<"button">;
  return (
    <button
      {...button}
      type={type}
      className={classes}
      data-variant={variant}
      data-size={size}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {inner}
    </button>
  );
}
