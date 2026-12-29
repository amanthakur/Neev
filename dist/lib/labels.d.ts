import { type ReactNode } from "react";
import type { LabelText } from "./label-texts.ts";
export type { LabelText };
export type LabelVars = Record<string, string | number>;
/** The words Neev's components say by themselves, in your language. The key is the English text; the value is yours, or a
 *  function when the words depend on a number. `{name}` stands for something that is filled in. */
export type Labels = Partial<Record<LabelText, string | ((vars: LabelVars) => string)>>;
/** Says one of Neev's own texts. */
export type Say = (text: LabelText, vars?: LabelVars) => string;
/** English, for functions that run outside a component. */
export declare const english: Say;
/** Marks a text in a table outside a component, so the list of labels finds it. Say it with useLabels when it is shown. */
export declare const label: (text: LabelText) => LabelText;
/** Puts every text that Neev brings itself in your language: names for screen readers like “Close”, and small words like
 *  “Loading”. Texts you leave out stay English. `labels.json` in the package lists them all. */
export declare function LabelsProvider({ labels, children }: {
    labels: Labels;
    children: ReactNode;
}): import("react").JSX.Element;
/** For your own components: says a text the way the nearest LabelsProvider wants it. */
export declare function useLabels(): Say;
/** One of Neev's texts inside a component that also runs on the server. */
export declare function LabelWords({ text, vars }: {
    text: LabelText;
    vars?: LabelVars;
}): string;
