import type { ComponentProps } from "react";
import { cx } from "../lib/cx.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";

export type BadgeTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "outline" | "solid";

export type BadgeProps = ComponentProps<"span"> & {
  tone?: BadgeTone;
  icon?: IconSource;
  /** A small dot in the tone's colour before the text, for live states like "Online". */
  dot?: boolean;
  /** A small round picture before the text, like a person or a shop. */
  avatar?: string;
  /** Pill is round; rounded is a softer rectangle for denser tables. */
  shape?: "pill" | "rounded";
  size?: "sm" | "md" | "lg";
  /** A remove button after the text, named "Remove {text}". */
  onRemove?: () => void;
};

/** A short status or category. The words always say the state; colour only backs them up. */
export function Badge({ tone = "neutral", icon, dot, avatar, shape = "pill", size = "md", onRemove, className, children, ...props }: BadgeProps) {
  return (
    <span className={cx("nv-badge", className)} data-tone={tone} data-shape={shape} data-size={size} {...props}>
      {dot && <span className="nv-badge__dot" aria-hidden="true" />}
      {avatar && <img className="nv-badge__avatar" src={avatar} alt="" />}
      {icon && <Icon name={icon} />}
      {children}
      {onRemove && (
        <button type="button" className="nv-badge__remove" aria-label={`Remove ${typeof children === "string" ? children : "item"}`} onClick={onRemove}>
          <Icon name="close" />
        </button>
      )}
    </span>
  );
}
