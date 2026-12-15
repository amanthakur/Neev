import { type ComponentProps, type ReactNode } from "react";
export type RangeProps = Omit<ComponentProps<"input">, "type" | "value" | "defaultValue" | "onChange"> & {
    value?: number;
    defaultValue?: number;
    onChange?: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    /** Shows the value beside the label, formatted however you like: `(v) => \`${v}%\``. */
    formatValue?: (value: number) => ReactNode;
    /** A visible label. Leave out only if you label it another way. */
    label?: ReactNode;
    /** Small labels under the track at these values, like the min and max. */
    marks?: {
        value: number;
        label: ReactNode;
    }[];
};
/** A slider for choosing a number where the exact value matters less than the feel: a volume, a
 *  discount, a budget. It is the browser's own range input, so keyboard and screen readers work
 *  as people expect. For exact numbers, use a text field. */
export declare function Range({ value, defaultValue, onChange, min, max, step, formatValue, label, marks, className, id, style, ...props }: RangeProps): import("react").JSX.Element;
