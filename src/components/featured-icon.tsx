import { cx } from "../lib/cx.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";

export type FeaturedIconProps = {
  icon: IconSource;
  /** light: a tinted circle. halo: the circle with a soft ring around it, for dialogs and empty
   *  states. solid: filled, for the strongest moments. outline: thin rings, quiet and airy.
   *  tile: a white rounded square with an edge, for cards and lists. */
  appearance?: "light" | "halo" | "solid" | "outline" | "tile";
  tone?: "accent" | "neutral" | "info" | "success" | "warning" | "danger";
  /** 32, 40, 48 or 56px. */
  size?: "sm" | "md" | "lg" | "xl";
  /** Names the icon when nothing next to it says what it means. */
  label?: string;
  className?: string;
};

/** An icon set in a shape, to anchor a dialog, an empty state, a metric or a step. It gives the
 *  eye a starting point; the words beside it carry the meaning. */
export function FeaturedIcon({ icon, appearance = "light", tone = "neutral", size = "md", label, className }: FeaturedIconProps) {
  return (
    <span
      className={cx("nv-featured-icon", className)}
      data-appearance={appearance}
      data-tone={tone}
      data-size={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <Icon name={icon} />
    </span>
  );
}
