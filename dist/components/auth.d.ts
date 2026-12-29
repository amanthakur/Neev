import { type ComponentProps } from "react";
import { type Say } from "../lib/labels.tsx";
import { type IconSource } from "../lib/icons.tsx";
import type { ControlSize } from "./field.tsx";
export type PasswordInputProps = Omit<ComponentProps<"input">, "size" | "type"> & {
    /** An icon inside the field, at the start, such as "lock". */
    icon?: IconSource;
    size?: ControlSize;
    /** "current-password" when signing in, "new-password" when choosing one. */
    autoComplete?: "current-password" | "new-password";
};
/** A password field with a Show button, so people can check what they typed. Never prefill it. */
export declare function PasswordInput({ className, icon, size, autoComplete, ...props }: PasswordInputProps): import("react").JSX.Element;
export type PasswordScore = {
    score: 0 | 1 | 2 | 3 | 4;
    label: string;
    hint?: string;
};
/** A quick guide to how strong a password is, from 0 to 4. It guides people as they type; your
 *  server should still check passwords against known leaks. */
export declare function scorePassword(password: string, avoid?: string[], minLength?: number, tr?: Say): PasswordScore;
export type PasswordStrengthProps = {
    /** The password being typed. */
    value: string;
    /** Words the password shouldn't contain, like the person's name and email. */
    avoid?: string[];
    minLength?: number;
    /** Point the password field's aria-describedby at this id. */
    id?: string;
    className?: string;
};
/** A live meter under a new-password field, with one tip on how to make it stronger. */
export declare function PasswordStrength({ value, avoid, minLength, id, className }: PasswordStrengthProps): import("react").JSX.Element;
export type ResendCodeProps = {
    /** Called when someone asks for a new code. Return a promise to show "Sending…". */
    onResend: () => void | Promise<void>;
    /** Seconds to wait before a new code can be sent. */
    seconds?: number;
    /** Where the code goes, said after it is sent: "your email", "+91 98•••• 4210". */
    destination?: string;
    className?: string;
};
/** "Send a new code in 0:24", then a button. Waiting stops people flooding their own inbox. */
export declare function ResendCode({ onResend, seconds, destination, className }: ResendCodeProps): import("react").JSX.Element;
