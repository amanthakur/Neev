import { type ComponentProps, type ReactNode } from "react";
export type CheckboxProps = Omit<ComponentProps<"input">, "type"> & {
    /** Shows a dash: some, not all, of a group is selected. */
    indeterminate?: boolean;
    /** A label next to the box. Leave it out and use <Label htmlFor> when the layout needs it elsewhere. */
    label?: ReactNode;
};
/** A real checkbox, so it works in forms and with every screen reader. Brand-coloured when checked. */
export declare function Checkbox({ className, indeterminate, label, id, ...props }: CheckboxProps): import("react").JSX.Element;
export type RadioGroupProps = Omit<ComponentProps<"fieldset">, "onChange" | "defaultValue"> & {
    /** Names the group. It is read before each option. */
    label: ReactNode;
    /** Hide the label visually but keep it for screen readers. */
    hideLabel?: boolean;
    name?: string;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** Lay options side by side. */
    orientation?: "vertical" | "horizontal";
};
/** A group of native radio buttons: arrow keys move between them, Tab leaves the group. */
export declare function RadioGroup({ label, hideLabel, name, value, defaultValue, onValueChange, orientation, disabled, className, children, ...props }: RadioGroupProps): import("react").JSX.Element;
export type RadioProps = Omit<ComponentProps<"input">, "type" | "name" | "checked" | "onChange"> & {
    value: string;
    label: ReactNode;
    /** A line of help under the label. */
    description?: ReactNode;
};
export declare function Radio({ value, label, description, className, id, ...props }: RadioProps): import("react").JSX.Element;
export type SwitchProps = Omit<ComponentProps<"button">, "onChange" | "value" | "defaultValue"> & {
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    /** Sends "on" with the form under this name while the switch is on. */
    name?: string;
    label?: ReactNode;
    size?: "sm" | "md";
};
/** For a setting that takes effect at once. Inside a form that is submitted, a Checkbox is clearer. */
export declare function Switch({ checked, defaultChecked, onCheckedChange, name, label, size, className, id, ...props }: SwitchProps): import("react").JSX.Element;
