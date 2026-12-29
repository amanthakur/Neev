import { type ReactNode } from "react";
import { type IconSource } from "../lib/icons.tsx";
export type NotificationEvent = {
    id: string;
    label: string;
    description?: string;
    /** Channels that are always on and can't be changed, like an email for a new sign-in. */
    locked?: string[];
};
export type NotificationGroup = {
    title: string;
    events: NotificationEvent[];
};
export type NotificationChannel = {
    id: string;
    label: string;
    icon?: IconSource;
};
/** Which channels are on, by event: { invoicePaid: { email: true, push: false } }. */
export type NotificationValue = Record<string, Record<string, boolean>>;
export type NotificationMatrixProps = {
    groups: NotificationGroup[];
    channels: NotificationChannel[];
    value: NotificationValue;
    onChange: (value: NotificationValue) => void;
    /** Shows “Reset to defaults” while the value differs from these. */
    defaults?: NotificationValue;
    /** Names the table. */
    label?: string;
    /** Extra actions beside the count, like Send test. */
    actions?: ReactNode;
    className?: string;
};
/** Which updates reach people, and where: events in groups down the side, channels across the
 *  top. Changes apply at once, so there is no Save button. Locked channels stay on. */
export declare function NotificationMatrix({ groups, channels, value, onChange, defaults, label: labelProp, actions, className }: NotificationMatrixProps): import("react").JSX.Element;
