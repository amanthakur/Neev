import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
import type { ModelOption } from "../ai/assistant.tsx";
export type SettingsSection = {
    id: string;
    label: string;
    icon?: IconSource;
    content: ReactNode;
};
export type SettingsModalProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    sections: SettingsSection[];
    title?: string;
    section?: string;
    defaultSection?: string;
    onSectionChange?: (id: string) => void;
    className?: string;
};
/** Settings in a dialog: sections down the side, the chosen one beside them. On a phone the list
 *  and the section take turns, with a back button. Each section saves on its own. */
export declare function SettingsModal({ open, onOpenChange, sections, title: titleProp, section, defaultSection, onSectionChange, className }: SettingsModalProps): import("react").JSX.Element;
export type CalendarEvent = {
    id: string;
    title: string;
    /** ISO date ("2026-12-18") for all day, or date and time ("2026-12-18T10:30"). */
    start: string;
    end?: string;
    tone?: "accent" | "success" | "warning" | "danger" | "neutral";
};
export type EventCalendarProps = {
    events: CalendarEvent[];
    /** The month shown, as "2026-12". */
    month?: string;
    defaultMonth?: string;
    onMonthChange?: (month: string) => void;
    /** The day whose events are listed under the grid, as "2026-12-18". */
    selected?: string;
    defaultSelected?: string;
    onSelect?: (day: string) => void;
    onEventClick?: (event: CalendarEvent) => void;
    /** 0 for Sunday, 1 for Monday. */
    weekStartsOn?: 0 | 1;
    locale?: string;
    /** Events shown in a day before “+2 more”. */
    maxPerDay?: number;
    className?: string;
};
/** A month of events: a grid on wide screens and dots on phones, with the chosen day's events
 *  listed below. Arrow keys move between days. */
export declare function EventCalendar({ events, month, defaultMonth, onMonthChange, selected, defaultSelected, onSelect, onEventClick, weekStartsOn, locale, maxPerDay, className }: EventCalendarProps): import("react").JSX.Element;
export type DataGridColumn<T> = {
    key: keyof T & string;
    label: string;
    type?: "text" | "number" | "select";
    /** Choices for a select column. */
    options?: string[];
    editable?: boolean;
    width?: string;
    align?: "start" | "end";
    format?: (value: T[keyof T]) => string;
    /** Return a message to refuse a value, or nothing to accept it. */
    validate?: (value: string) => string | void;
};
export type DataGridProps<T extends {
    id: string;
}> = {
    columns: DataGridColumn<T>[];
    rows: T[];
    /** Called with the new rows after each edit. */
    onRowsChange: (rows: T[]) => void;
    label: string;
    className?: string;
};
/** A table people edit in place, like a small spreadsheet. Arrow keys move between cells; Enter
 *  or typing starts an edit, Enter saves and moves down, Tab saves and moves right, Escape cancels. */
export declare function DataGrid<T extends {
    id: string;
}>({ columns, rows, onRowsChange, label, className }: DataGridProps<T>): import("react").JSX.Element;
export type SocialButtonProps = {
    /** The provider's name, as it brands itself: “Google”, “GitHub”. */
    provider: string;
    /** The provider's own mark, from their brand kit. Neev ships no logos. */
    icon?: ReactNode;
    /** The words before the name. */
    action?: string;
    onClick?: () => void;
    href?: string;
    loading?: boolean;
    disabled?: boolean;
    className?: string;
};
/** “Continue with Google”, full width, with the provider's mark. Use the mark and colours the
 *  provider's brand rules give you; Neev only draws the button. */
export declare function SocialButton({ provider, icon, action: actionProp, onClick, href, loading, disabled, className }: SocialButtonProps): import("react").JSX.Element;
export type ComposerPanelProps = {
    title: ReactNode;
    icon?: IconSource;
    children: ReactNode;
    /** Buttons at the end of the title row. */
    actions?: ReactNode;
    onClose?: () => void;
    className?: string;
};
/** A panel that sits on top of a ChatComposer, joined to it: files in context, a plan to approve,
 *  a reply being quoted. Put it right before the composer. */
export declare function ComposerPanel({ title, icon, children, actions, onClose, className }: ComposerPanelProps): import("react").JSX.Element;
export type ModelPickerProps = {
    models: ModelOption[];
    value: string;
    onChange: (id: string) => void;
    /** Names the picker. */
    label?: string;
    className?: string;
};
/** Picks the model for the next message. Each option says what it's good at, so people choose by
 *  the task, not by the name. */
export declare function ModelPicker({ models, value, onChange, label: labelProp, className }: ModelPickerProps): import("react").JSX.Element;
export type ComposerToolProps = {
    label: string;
    icon: IconSource;
    pressed: boolean;
    onPressedChange: (pressed: boolean) => void;
    disabled?: boolean;
    className?: string;
};
/** A tool people switch on for the next message, like Web search or Think longer. Goes in
 *  ChatComposer's tools slot. */
export declare function ComposerTool({ label, icon, pressed, onPressedChange, disabled, className }: ComposerToolProps): import("react").JSX.Element;
