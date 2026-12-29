"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { cx } from "../lib/cx.ts";
import { label, useLabels, type LabelText } from "../lib/labels.tsx";
import { useSlide } from "../lib/motion.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { useTheme, type Theme } from "../lib/theme.tsx";

const OPTIONS: { value: Theme; label: LabelText; icon: IconSource }[] = [
  { value: "system", label: label("Device"), icon: "auto" },
  { value: "light", label: label("Light"), icon: "sun" },
  { value: "dark", label: label("Dark"), icon: "moon" },
];

/** Light, dark or follow the device. Works best inside <ThemeProvider>. */
export function ThemeToggle({ showLabels = false, className, ...props }: ComponentProps<"div"> & { showLabels?: boolean }) {
  const tr = useLabels();
  const { theme, setTheme } = useTheme();
  const [ready, setReady] = useState(false);
  // The saved theme is only known in the browser, so nothing shows as pressed until then.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setReady(true), []);
  const ref = useSlide<HTMLDivElement>(`${ready}${theme}`);
  return (
    <div ref={ref} role="group" aria-label={tr("Theme")} className={cx("nv-segmented", className)} {...props}>
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={ready && theme === o.value}
          aria-label={showLabels ? undefined : tr(o.label)}
          title={showLabels ? undefined : tr(o.label)}
          onClick={() => setTheme(o.value)}
        >
          <Icon name={o.icon} />
          {showLabels && tr(o.label)}
        </button>
      ))}
    </div>
  );
}
