import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type ComboboxOption = {
    value: string;
    label: string;
    /** A second line under the label. */
    description?: string;
    icon?: IconSource;
    /** Options with the same group are listed together under that heading. */
    group?: string;
    disabled?: boolean;
};
type Common = {
    id?: string;
    /** Submitted with forms: one hidden input per selected value. */
    name?: string;
    options: ComboboxOption[];
    placeholder?: string;
    disabled?: boolean;
    invalid?: boolean;
    required?: boolean;
    /** A clear button that empties the field. */
    clearable?: boolean;
    /** Called as people type. Use it to load options from a server; Neev stops filtering then. */
    onSearch?: (query: string) => void;
    /** Shows a loading row while results arrive. */
    loading?: boolean;
    /** What to say when nothing matches. */
    noOptionsMessage?: (query: string) => ReactNode;
    "aria-describedby"?: string;
    /** Same as `invalid`; the Field component sets it. */
    "aria-invalid"?: boolean | "true" | "false";
    "aria-labelledby"?: string;
    className?: string;
};
export type ComboboxProps = Common & ({
    multiple?: false;
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (value: string | null) => void;
} | {
    multiple: true;
    value?: string[];
    defaultValue?: string[];
    onChange?: (value: string[]) => void;
});
/** A select people can type into, to search long lists. With `multiple`, picks show as tags in the
 *  field and Backspace removes the last one. For a short list with no search, the native Select is
 *  simpler and works better on phones. */
export declare function Combobox(props: ComboboxProps): import("react").JSX.Element;
export {};
