"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { label as labelOf, useLabels, type LabelText } from "../lib/labels.tsx";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { Tooltip } from "./tooltip.tsx";

/* ---------- Avatar ---------- */

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
export type Presence = "online" | "busy" | "focus" | "offline";
export type AvatarStatus = "approved" | "declined" | "locked";

export type AvatarProps = {
  /** The person or thing it shows. Used for the image's alt text and the initials. */
  name: string;
  src?: string;
  size?: AvatarSize;
  /** Circles are people; squares are things: projects, teams, shops. */
  appearance?: "circle" | "square";
  /** Shows whether a person is around. Said to screen readers too. */
  presence?: Presence;
  /** A small badge for an outcome, like a review being approved. */
  status?: AvatarStatus;
  /** Makes the avatar a link. */
  href?: string;
  /** Makes the avatar a button. */
  onClick?: () => void;
  /** Hides it from screen readers when the name is already written next to it. */
  decorative?: boolean;
  className?: string;
};

const PRESENCE_TEXT: Record<Presence, LabelText> = { online: labelOf("online"), busy: labelOf("busy"), focus: labelOf("focusing"), offline: labelOf("offline") };
const STATUS_TEXT: Record<AvatarStatus, LabelText> = { approved: labelOf("approved"), declined: labelOf("declined"), locked: labelOf("locked") };
const STATUS_ICON: Record<AvatarStatus, IconSource> = { approved: "check", declined: "close", locked: "lock" };

/** Up to two letters from a name: "Meera Joshi" → "MJ", "Neev Studio" → "NS", "kabir" → "K". */
export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[words.length - 1][0] : (words[0]?.[0] ?? "?");
  return letters.toUpperCase();
}

/** A picture of a person or thing, or their initials when there is no picture or it fails to load. */
export function Avatar({ name, src, size = "md", appearance = "circle", presence, status, href, onClick, decorative, className }: AvatarProps) {
  const tr = useLabels();
  const [failed, setFailed] = useState(false);
  const extra = [presence && tr(PRESENCE_TEXT[presence]), status && tr(STATUS_TEXT[status])].filter(Boolean).join(", ");
  const label = extra ? `${name} (${extra})` : name;
  const face =
    src && !failed ? (
      <img className="nv-avatar__img" src={src} alt="" onError={() => setFailed(true)} loading="lazy" decoding="async" />
    ) : (
      <span className="nv-avatar__initials" aria-hidden="true">
        {appearance === "square" && size === "xs" ? initials(name)[0] : initials(name)}
      </span>
    );
  const inner = (
    <>
      {face}
      {presence && <span className="nv-avatar__presence" data-presence={presence} aria-hidden="true" />}
      {status && (
        <span className="nv-avatar__status" data-status={status} aria-hidden="true">
          <Icon name={STATUS_ICON[status]} />
        </span>
      )}
    </>
  );
  const common = {
    className: cx("nv-avatar", className),
    "data-size": size,
    "data-shape": appearance,
  };
  if (href) {
    return (
      <a {...common} href={href} aria-label={label}>
        {inner}
      </a>
    );
  }
  if (onClick) {
    return (
      <button {...common} type="button" onClick={onClick} aria-label={label}>
        {inner}
      </button>
    );
  }
  return (
    <span {...common} role={decorative ? undefined : "img"} aria-label={decorative ? undefined : label} aria-hidden={decorative || undefined}>
      {inner}
    </span>
  );
}

/* ---------- AvatarGroup ---------- */

export type AvatarGroupProps = {
  people: { name: string; src?: string; href?: string; presence?: Presence }[];
  size?: AvatarSize;
  /** How many to show before "+N". */
  max?: number;
  /** Stack overlaps them to save space; grid lays them out in rows. */
  appearance?: "stack" | "grid";
  /** Names the group, like "Order watchers". */
  label?: string;
  className?: string;
};

/** Several avatars together: who is on a team, watching an order, or editing now. */
export function AvatarGroup({ people, size = "md", max = 5, appearance = "stack", label: labelProp, className }: AvatarGroupProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("People") : labelProp;
  const shown = people.length > max ? people.slice(0, max - 1) : people;
  const rest = people.slice(shown.length);
  return (
    <ul className={cx("nv-avatar-group", className)} data-appearance={appearance} data-size={size} aria-label={`${label}: ${people.length}`}>
      {shown.map((p, i) => (
        <li key={`${p.name}-${i}`}>
          <Tooltip content={p.name}>
            <Avatar name={p.name} src={p.src} href={p.href} presence={p.presence} size={size} />
          </Tooltip>
        </li>
      ))}
      {rest.length > 0 && (
        <li>
          <Tooltip content={rest.map((p) => p.name).join(", ")}>
            <span className="nv-avatar nv-avatar--more" data-size={size} data-shape="circle" tabIndex={0} role="img" aria-label={tr("{count} more: {names}", { count: rest.length, names: rest.map((p) => p.name).join(", ") })}>
              <span className="nv-avatar__initials" aria-hidden="true">
                +{rest.length}
              </span>
            </span>
          </Tooltip>
        </li>
      )}
    </ul>
  );
}

/* ---------- Image ---------- */

export type ImageProps = Omit<ComponentProps<"img">, "alt"> & {
  /** Say what matters in the picture. Use "" only for pure decoration. */
  alt: string;
  /** A different picture for the dark theme, like a screenshot of the app in dark mode. */
  srcDark?: string;
  radius?: "0" | "sm" | "md" | "lg" | "xl" | "2xl";
  /** Keeps the shape while loading, like "16 / 9" or "1". */
  aspectRatio?: string;
  /** Covers the box (cropping) or fits inside it. */
  fit?: "cover" | "contain";
};

/** A picture that loads lazily, keeps its shape while loading, shows a quiet placeholder if it
 *  fails, and can swap for a dark-theme version. */
export function Image({ alt, src, srcDark, radius = "md", aspectRatio, fit = "cover", className, style, onError, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);
  const box = { aspectRatio, borderRadius: radius === "0" ? 0 : `var(--nv-radius-${radius})`, ...style };
  if (failed) {
    return (
      <span className={cx("nv-image nv-image--failed", className)} style={box} role={alt ? "img" : undefined} aria-label={alt || undefined}>
        <Icon name="image" />
      </span>
    );
  }
  const img = (
    <img
      className={cx("nv-image", !srcDark && className)}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      style={{ ...box, objectFit: fit }}
      onError={(e) => {
        setFailed(true);
        onError?.(e);
      }}
      {...props}
    />
  );
  if (!srcDark) return img;
  return (
    <picture className={cx("nv-picture", className)}>
      <source srcSet={srcDark} media="(prefers-color-scheme: dark)" />
      {img}
    </picture>
  );
}

/* ---------- Tile ---------- */

export type TileProps = Omit<ComponentProps<"span">, "children"> & {
  /** An icon, an emoji or a small image. */
  children: ReactNode;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  background?: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "inverse" | "none";
  /** Adds a hairline, for tiles on a matching background. */
  border?: boolean;
  /** Says what the tile shows. Leave out when text next to it says the same. */
  label?: string;
};

/** A rounded square holding an icon, emoji or logo: app icons, categories, file types. */
export function Tile({ children, size = "md", background = "neutral", border, label, className, ...props }: TileProps) {
  return (
    <span
      className={cx("nv-tile", className)}
      data-size={size}
      data-tone={background}
      data-border={border ? "" : undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...props}
    >
      {children}
    </span>
  );
}

/* ---------- ObjectIcon ---------- */

export const objectTypes = {
  order: { icon: "bag", tone: "accent" },
  invoice: { icon: "doc", tone: "info" },
  product: { icon: "box", tone: "warning" },
  customer: { icon: "user", tone: "success" },
  task: { icon: "check", tone: "info" },
  issue: { icon: "alert-circle", tone: "danger" },
  page: { icon: "book", tone: "info" },
  report: { icon: "chart", tone: "accent" },
  folder: { icon: "folder", tone: "warning" },
  message: { icon: "chat", tone: "success" },
  image: { icon: "image", tone: "danger" },
  link: { icon: "link", tone: "neutral" },
} as const satisfies Record<string, { icon: IconSource; tone: TileProps["background"] }>;
export type ObjectType = keyof typeof objectTypes;

/** A small, coloured mark for a kind of thing (an order, an invoice, a product) so people can tell
 *  types apart in mixed lists and search results. The colour helps; the shape and the label say it. */
export function ObjectIcon({ type, size = "sm", label, className }: { type: ObjectType; size?: TileProps["size"]; label?: string; className?: string }) {
  const o = objectTypes[type];
  return (
    <Tile size={size} background={o.tone} label={label} className={cx("nv-object-icon", className)}>
      <Icon name={o.icon} />
    </Tile>
  );
}
