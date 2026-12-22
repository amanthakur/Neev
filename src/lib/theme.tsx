"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePressMotion } from "./press.tsx";

export type Theme = "light" | "dark" | "system";
const KEY = "neev-theme";

type ThemeState = { theme: Theme; resolved: "light" | "dark"; setTheme: (theme: Theme) => void };
const ThemeContext = createContext<ThemeState | null>(null);

const systemDark = () => typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;

function apply(theme: Theme) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  if (theme !== "system") root.classList.add(theme);
}

/** Put this in <head> (or at the top of <body>) so the saved theme applies before the first paint. */
export function ThemeScript() {
  const code = `try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")document.documentElement.classList.add(t)}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}

/** Remembers light, dark or "follow the device" per browser, by setting a class on <html>.
 *  It also turns on the press motion for every control.
 *  Without a provider, Neev follows the device, and you can still set class="dark" yourself. */
export function ThemeProvider({ children, defaultTheme = "system" }: { children: ReactNode; defaultTheme?: Theme }) {
  const [theme, setThemeState] = useState<Theme>(defaultTheme);
  const [dark, setDark] = useState(false);
  usePressMotion();

  useEffect(() => {
    let saved: Theme | null = null;
    try {
      const t = localStorage.getItem(KEY);
      if (t === "light" || t === "dark") saved = t;
    } catch {
      /* storage can be blocked */
    }
    // Reading the browser's saved choice has to wait for the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved) setThemeState(saved);
    setDark(systemDark());
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setDark(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    apply(next);
    try {
      if (next === "system") localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next);
    } catch {
      /* storage can be blocked */
    }
  }, []);

  const value = useMemo<ThemeState>(
    () => ({ theme, setTheme, resolved: theme === "system" ? (dark ? "dark" : "light") : theme }),
    [theme, dark, setTheme],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** The current theme. Outside a ThemeProvider it reports "system" and setTheme still works. */
export function useTheme(): ThemeState {
  const ctx = useContext(ThemeContext);
  if (ctx) return ctx;
  return {
    theme: "system",
    resolved: systemDark() ? "dark" : "light",
    setTheme: (t) => apply(t),
  };
}
