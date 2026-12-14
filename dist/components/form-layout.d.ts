import { type ComponentProps, type ReactElement, type ReactNode } from "react";
/** A form of sections. On wide screens each section puts its title and description on the left. */
export declare function FormLayout({ className, ...props }: ComponentProps<"form">): import("react").JSX.Element;
/** A group of fields with a title. The title names the group for screen readers too. */
export declare function FormSection({ title, description, className, children, ...props }: Omit<ComponentProps<"fieldset">, "title"> & {
    title: ReactNode;
    description?: ReactNode;
}): import("react").JSX.Element;
type ControlProps = {
    id?: string;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean | "true" | "false";
};
export type FieldProps = {
    label: ReactNode;
    /** Help that stays visible under the control. */
    description?: ReactNode;
    /** When set, the control is marked invalid and this message is read with it. Say how to fix it. */
    error?: ReactNode;
    /** Span both columns. */
    wide?: boolean;
    className?: string;
    /** One control: Input, Textarea, Select, Switch… It receives id, aria-describedby and aria-invalid. */
    children: ReactElement<ControlProps>;
};
/** Connects a label, help text and an error message to one control. */
export declare function Field({ label, description, error, wide, className, children }: FieldProps): import("react").JSX.Element;
/** The buttons at the end of a form. Put the primary action last so it sits on the right. */
export declare function FormActions({ className, ...props }: ComponentProps<"div">): import("react").JSX.Element;
export {};
