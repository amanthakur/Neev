// Neev's own brand: the icon, the mark, the wordmark and the four characters. The arch is a doorway,
// the two letters e are its eyes, and the door is its mouth. Everything is drawn on one grid: the
// arch is 120 wide, 132 tall, and stands on y = 0.
import type { ReactNode } from "react";
import { cx } from "../lib/cx.ts";

const ARCH = "M-60 0V-72A60 60 0 0 1 60 -72V0Z";
const DOOR = "M-17 0V-23A17 17 0 0 1 17 -23V0Z";
const EE = "M-5.834 -78.2A19.0 19.0 0 1 0 -7.206 -74.02H-22.93A2.09 2.09 0 0 1 -22.93 -78.2ZM-33.19 -83.9A8.74 8.74 0 0 1 -15.71 -83.9ZM43.066 -78.2A19.0 19.0 0 1 0 41.694 -74.02H25.97A2.09 2.09 0 0 1 25.97 -78.2ZM15.71 -83.9A8.74 8.74 0 0 1 33.19 -83.9Z";

export const named = (label?: string) => (label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const });

/** Inside the black tile: the arch in white. Below 44px the eyes are dots, because the letters
 *  would blur. */
export function NeevIconArt({ detailed }: { detailed: boolean }) {
  return (
    <g transform={detailed ? "translate(85 147) scale(.88)" : "translate(85 150)"}>
      <path d={detailed ? ARCH + EE : ARCH} fill="#fff" fillRule="evenodd" />
      <path d={DOOR} fill="#b6a2fa" />
      {!detailed && (
        <g fill="#121214">
          <circle cx="-24.45" cy="-82" r="19" />
          <circle cx="24.45" cy="-82" r="19" />
        </g>
      )}
    </g>
  );
}

export type NeevIconProps = {
  /** In pixels. Never smaller than 16. */
  size?: number;
  /** Names it for screen readers. Leave it out when “Neev” is written beside it. */
  label?: string;
  className?: string;
};

/** The app icon: the arch on its black tile. The same in light and dark. */
export function NeevIcon({ size = 28, label, className }: NeevIconProps) {
  return (
    <svg className={cx("nv-neev-icon", className)} width={size} height={size} viewBox="0 0 170 170" focusable="false" {...named(label)}>
      <rect width="170" height="170" rx="46" fill="#121214" />
      <NeevIconArt detailed={size >= 44} />
    </svg>
  );
}

/** The mark without its tile, for a moment with room around it, like a sign-in page. It takes the
 *  colour of the text around it, and the eyes turn with the theme. Use 40px or more. */
export function NeevMark({ size = 56, label, className }: NeevIconProps) {
  return (
    <svg className={cx("nv-neev-mark", className)} width={(size * 120) / 132} height={size} viewBox="-60 -132 120 132" focusable="false" {...named(label)}>
      <path d={ARCH} fill="currentColor" />
      <path d={EE} fill="var(--nv-fill-ink, #fff)" fillRule="evenodd" />
      <path d={DOOR} fill="#b6a2fa" />
    </svg>
  );
}

/** The name, drawn. It takes the colour of the text around it. */
export function NeevWordmark({ size = 16, label = "Neev", className }: { /** Its height in pixels. */ size?: number; label?: string; className?: string }) {
  return (
    <svg className={cx("nv-neev-wordmark", className)} width={Math.round(size * 4.0816 * 10) / 10} height={size} viewBox="0 0 408.16 100" fill="currentColor" focusable="false" role="img" aria-label={label}>
      <path d="M0 100V45.41A45.41 45.41 0 0 1 90.82 45.41V100H60.55V59A15.14 15.14 0 0 0 30.27 59V100Z" />
      {[146.94, 252.89].map((x) => (
        <path key={x} transform={`translate(${x} 50)`} d="M48.99 10A50 50 0 1 0 45.38 21H4A5.5 5.5 0 0 1 4 10ZM-23 -5A23 23 0 0 1 23 -5Z" />
      ))}
      <path d="M308.16 0H340.82L358.33 54.6L375.6 0H408.16L373.47 100H343.2Z" />
    </svg>
  );
}

/* ---------- Characters ---------- */

export const NEEV_CHARACTERS = ["round", "pointed", "cusped", "stepped"] as const;
export type NeevCharacterKind = (typeof NEEV_CHARACTERS)[number];
export type NeevMood = "calm" | "happy" | "focused" | "surprised" | "asleep";

const BODY: Record<NeevCharacterKind, ReactNode> = {
  round: <path d={ARCH} />,
  pointed: <path d="M-60 0V-69.91C-60 -95.89 -51.03 -111.15 -31.78 -123.9C-18.2 -132.25 -6.02 -141.72 0 -153.95C6.02 -141.72 18.2 -132.25 31.78 -123.9C51.03 -111.15 60 -95.89 60 -69.91V0Z" />,
  cusped: (
    <>
      <path d="M-60 0V-77.5H60V0Z" />
      <circle cy="-72" r="55.55" />
      <ellipse cy="-54.58" rx="18.72" ry="11.78" transform="translate(0 -72) rotate(0)" />
        <ellipse cy="-54.65" rx="18.74" ry="12.93" transform="translate(0 -72) rotate(37.57)" />
        <ellipse cy="-54.65" rx="18.74" ry="12.93" transform="translate(0 -72) rotate(-37.57)" />
        <ellipse cy="-55.48" rx="17.41" ry="12.97" transform="translate(0 -72) rotate(68.73)" />
        <ellipse cy="-55.48" rx="17.41" ry="12.97" transform="translate(0 -72) rotate(-68.73)" />
    </>
  ),
  stepped: <path d="M-60 0V-97.5Q-60 -102.9 -54.6 -102.9H-48.4Q-43 -102.9 -43 -108.3V-119.5Q-43 -124.9 -37.6 -124.9H-27.4Q-22 -124.9 -22 -130.3V-140.5Q-22 -145.9 -16.6 -145.9H16.6Q22 -145.9 22 -140.5V-130.3Q22 -124.9 27.4 -124.9H37.6Q43 -124.9 43 -119.5V-108.3Q43 -102.9 48.4 -102.9H54.6Q60 -102.9 60 -97.5V0Z" />,
};

/** A character on the brand grid, to place in a drawing of your own. NeevCharacter wraps it. */
export function NeevCharacterArt({ kind = "round", mood = "calm" }: { kind?: NeevCharacterKind; mood?: NeevMood }) {
  const open = mood !== "happy" && mood !== "asleep";
  return (
    <g className="nv-character__art" data-kind={kind} data-mood={mood}>
      <g className="nv-character__body">{BODY[kind]}</g>
      <path className="nv-character__door" d={DOOR} />
      {[-24.45, 24.45].map((x) => (
        <g key={x} transform={`translate(${x} -82)`}>
          {open ? (
            <g className="nv-character__eye">
              <circle className="nv-character__white" r={mood === "surprised" ? 20.5 : 19} />
              <circle className="nv-character__pupil" r={mood === "surprised" ? 7.5 : 9.9} />
              {mood === "focused" && <path className="nv-character__lid" d="M-20.5 -20.5H20.5V-6H-20.5Z" />}
            </g>
          ) : (
            <path className="nv-character__shut" d={mood === "happy" ? "M-16 4Q0 -14 16 4" : "M-16 0Q0 7 16 0"} />
          )}
        </g>
      ))}
    </g>
  );
}
