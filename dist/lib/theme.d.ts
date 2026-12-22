import { type ReactNode } from "react";
export type Theme = "light" | "dark" | "system";
type ThemeState = {
    theme: Theme;
    resolved: "light" | "dark";
    setTheme: (theme: Theme) => void;
};
/** Put this in <head> (or at the top of <body>) so the saved theme applies before the first paint. */
export declare function ThemeScript(): import("react").JSX.Element;
/** Remembers light, dark or "follow the device" per browser, by setting a class on <html>.
 *  It also turns on the press motion for every control.
 *  Without a provider, Neev follows the device, and you can still set class="dark" yourself. */
export declare function ThemeProvider({ children, defaultTheme }: {
    children: ReactNode;
    defaultTheme?: Theme;
}): import("react").JSX.Element;
/** The current theme. Outside a ThemeProvider it reports "system" and setTheme still works. */
export declare function useTheme(): ThemeState;
export {};
