"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePressMotion } from "./press.js";
const KEY = "neev-theme";
const ThemeContext = createContext(null);
const systemDark = () => typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
function apply(theme) {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    if (theme !== "system")
        root.classList.add(theme);
}
/** Put this in <head> (or at the top of <body>) so the saved theme applies before the first paint. */
export function ThemeScript() {
    const code = `try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")document.documentElement.classList.add(t)}catch(e){}`;
    return _jsx("script", { dangerouslySetInnerHTML: { __html: code } });
}
/** Remembers light, dark or "follow the device" per browser, by setting a class on <html>.
 *  It also turns on the press motion for every control.
 *  Without a provider, Neev follows the device, and you can still set class="dark" yourself. */
export function ThemeProvider({ children, defaultTheme = "system" }) {
    const [theme, setThemeState] = useState(defaultTheme);
    const [dark, setDark] = useState(false);
    usePressMotion();
    useEffect(() => {
        let saved = null;
        try {
            const t = localStorage.getItem(KEY);
            if (t === "light" || t === "dark")
                saved = t;
        }
        catch {
            /* storage can be blocked */
        }
        // Reading the browser's saved choice has to wait for the browser.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (saved)
            setThemeState(saved);
        setDark(systemDark());
        const mq = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = () => setDark(mq.matches);
        mq.addEventListener("change", onChange);
        return () => mq.removeEventListener("change", onChange);
    }, []);
    const setTheme = useCallback((next) => {
        setThemeState(next);
        apply(next);
        try {
            if (next === "system")
                localStorage.removeItem(KEY);
            else
                localStorage.setItem(KEY, next);
        }
        catch {
            /* storage can be blocked */
        }
    }, []);
    const value = useMemo(() => ({ theme, setTheme, resolved: theme === "system" ? (dark ? "dark" : "light") : theme }), [theme, dark, setTheme]);
    return _jsx(ThemeContext.Provider, { value: value, children: children });
}
/** The current theme. Outside a ThemeProvider it reports "system" and setTheme still works. */
export function useTheme() {
    const ctx = useContext(ThemeContext);
    if (ctx)
        return ctx;
    return {
        theme: "system",
        resolved: systemDark() ? "dark" : "light",
        setTheme: (t) => apply(t),
    };
}
