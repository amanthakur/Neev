import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "link";
/** Heights 24, 30, 36, 44 and 52px. The icon sizes are square, for icon-only buttons. */
export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl" | "icon-xs" | "icon-sm" | "icon" | "icon-lg" | "icon-xl";

type Common = {
  /** primary: the main action, a dark fill. secondary: everything else. ghost: quiet toolbar actions. danger: cannot be undone. */
  variant?: ButtonVariant;
  /** Leave it out inside a ButtonGroup or ActionBar that has a size, so the button takes the group's. */
  size?: ButtonSize;
  /** An icon before the label. */
  icon?: IconSource;
  /** An icon after the label. */
  iconEnd?: IconSource;
  /** Shows a spinner, ignores presses and tells screen readers it is busy. The button keeps the keyboard focus. */
  loading?: boolean;
  /** Says it worked, in place of the label for a second or two, like “Saved”. Keep it as short as the label. See useDone. */
  done?: ReactNode;
  children?: ReactNode;
};

export type ButtonProps = Common & ComponentProps<"button"> & { href?: undefined };
export type ButtonLinkProps = Common & ComponentProps<"a"> & { href: string };

const stop = (e: MouseEvent) => e.preventDefault();

/** A button, or a link styled as one when you pass `href`. Icon-only buttons need an aria-label. */
export function Button(props: ButtonProps | ButtonLinkProps) {
  const { variant = "secondary", size, icon, iconEnd, loading = false, done, className, children, ...rest } = props;
  const label = (
    <>
      {loading ? <Icon name="loader" className="nv-spin" /> : icon && <Icon name={icon} />}
      {children}
      {iconEnd && <Icon name={iconEnd} />}
    </>
  );
  // The label keeps its place under the answer, so nothing beside the button moves.
  const inner =
    done === undefined ? (
      label
    ) : (
      <>
        {done ? <span className="nv-button__was">{label}</span> : label}
        <span className="nv-button__live" aria-live="polite">
          {done && (
            <span className="nv-button__done">
              <Icon name="check" />
              {done}
            </span>
          )}
        </span>
      </>
    );
  const classes = cx("nv-button", className);
  if (rest.href !== undefined) {
    const anchor = rest as ComponentProps<"a">;
    return (
      <a
        {...anchor}
        className={classes}
        data-variant={variant}
        data-size={size}
        aria-disabled={loading ? true : anchor["aria-disabled"]}
        aria-busy={loading ? true : anchor["aria-busy"]}
        onClick={loading ? stop : anchor.onClick}
      >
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
      disabled={disabled}
      // A disabled button would drop the keyboard focus, so it only stops listening.
      aria-disabled={loading ? true : button["aria-disabled"]}
      aria-busy={loading ? true : button["aria-busy"]}
      // A plain button without a handler stays without one, so it still works in a server component.
      onClick={loading && (button.onClick || type !== "button") ? stop : button.onClick}
    >
      {inner}
    </button>
  );
}
