"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { cx } from "../lib/cx.js";
import { label, useLabels } from "../lib/labels.js";
import { useSlide } from "../lib/motion.js";
import { Icon } from "../lib/icons.js";
import { useTheme } from "../lib/theme.js";
const OPTIONS = [
    { value: "system", label: label("Device"), icon: "auto" },
    { value: "light", label: label("Light"), icon: "sun" },
    { value: "dark", label: label("Dark"), icon: "moon" },
];
/** Light, dark or follow the device. Works best inside <ThemeProvider>. */
export function ThemeToggle({ showLabels = false, className, ...props }) {
    const tr = useLabels();
    const { theme, setTheme } = useTheme();
    const [ready, setReady] = useState(false);
    // The saved theme is only known in the browser, so nothing shows as pressed until then.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => setReady(true), []);
    const ref = useSlide(`${ready}${theme}`);
    return (_jsx("div", { ref: ref, role: "group", "aria-label": tr("Theme"), className: cx("nv-segmented", className), ...props, children: OPTIONS.map((o) => (_jsxs("button", { type: "button", "aria-pressed": ready && theme === o.value, "aria-label": showLabels ? undefined : tr(o.label), title: showLabels ? undefined : tr(o.label), onClick: () => setTheme(o.value), children: [_jsx(Icon, { name: o.icon }), showLabels && tr(o.label)] }, o.value))) }));
}
