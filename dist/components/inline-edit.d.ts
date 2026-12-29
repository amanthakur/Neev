import { type ReactNode } from "react";
export type InlineEditProps = {
    /** Names the field for screen readers and in the edit button: “Edit {label}”. */
    label: string;
    /** Shows the label above the field too. */
    showLabel?: boolean;
    value?: string;
    defaultValue?: string;
    /** Called when people confirm. Return a message to keep the editor open and show it as an error,
     *  or a promise for saving to a server. */
    onConfirm?: (value: string) => void | string | undefined | Promise<void | string | undefined>;
    onCancel?: () => void;
    /** Checks the value as people type; return a message to show it as an error. */
    validate?: (value: string) => string | undefined;
    /** A text area instead of one line. Enter adds a line; Ctrl or ⌘ + Enter confirms. */
    multiline?: boolean;
    /** Shown in the read view when empty. */
    placeholder?: string;
    /** How the value looks when not editing. Defaults to the text itself. */
    readView?: (value: string) => ReactNode;
    /** Leaving the field confirms by default, like most spreadsheet cells. Set false to keep it open. */
    confirmOnBlur?: boolean;
    /** Hide the confirm and cancel buttons. Enter and Escape still work. */
    hideActions?: boolean;
    startEditing?: boolean;
    disabled?: boolean;
    className?: string;
};
/** Text people can change where it is, without a separate form: a title, a price, a note.
 *  Press the text (or Enter on it) to edit; Enter confirms, Escape cancels. */
export declare function InlineEdit({ label, showLabel, value, defaultValue, onConfirm, onCancel, validate, multiline, placeholder: placeholderProp, readView, confirmOnBlur, hideActions, startEditing, disabled, className, }: InlineEditProps): import("react").JSX.Element;
