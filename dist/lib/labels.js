"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useMemo } from "react";
const fill = (text, vars) => (vars ? text.replace(/\{(\w+)\}/g, (whole, k) => (k in vars ? String(vars[k]) : whole)) : text);
/** English, for functions that run outside a component. */
export const english = fill;
/** Marks a text in a table outside a component, so the list of labels finds it. Say it with useLabels when it is shown. */
export const label = (text) => text;
const LabelsContext = createContext({});
/** Puts every text that Neev brings itself in your language: names for screen readers like “Close”, and small words like
 *  “Loading”. Texts you leave out stay English. `labels.json` in the package lists them all. */
export function LabelsProvider({ labels, children }) {
    const outer = useContext(LabelsContext);
    const value = useMemo(() => ({ ...outer, ...labels }), [outer, labels]);
    return _jsx(LabelsContext, { value: value, children: children });
}
/** For your own components: says a text the way the nearest LabelsProvider wants it. */
export function useLabels() {
    const labels = useContext(LabelsContext);
    return useCallback((text, vars) => {
        const own = labels[text];
        return typeof own === "function" ? own(vars ?? {}) : fill(own ?? text, vars);
    }, [labels]);
}
/** One of Neev's texts inside a component that also runs on the server. */
export function LabelWords({ text, vars }) {
    return useLabels()(text, vars);
}
