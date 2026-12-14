"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cloneElement, useId } from "react";
import { cx } from "../lib/cx.js";
/** A form of sections. On wide screens each section puts its title and description on the left. */
export function FormLayout({ className, ...props }) {
    return _jsx("form", { noValidate: true, className: cx("nv-form", className), ...props });
}
/** A group of fields with a title. The title names the group for screen readers too. */
export function FormSection({ title, description, className, children, ...props }) {
    const id = useId();
    return (_jsxs("fieldset", { className: cx("nv-form__section", className), "aria-describedby": description ? `${id}-d` : undefined, ...props, children: [_jsx("legend", { className: "nv-sr-only", children: title }), _jsxs("div", { className: "nv-form__intro", "aria-hidden": "true", children: [_jsx("p", { className: "nv-form__title", children: title }), description && _jsx("p", { className: "nv-form__description", children: description })] }), description && (_jsx("p", { id: `${id}-d`, className: "nv-sr-only", children: description })), _jsx("div", { className: "nv-form__fields", children: children })] }));
}
/** Connects a label, help text and an error message to one control. */
export function Field({ label, description, error, wide, className, children }) {
    const id = useId();
    const ids = [description && `${id}-d`, error && `${id}-e`].filter(Boolean).join(" ") || undefined;
    return (_jsxs("div", { className: cx("nv-form__field", className), "data-wide": wide || undefined, children: [_jsx("label", { className: "nv-label", htmlFor: id, children: label }), cloneElement(children, { id, "aria-describedby": ids, "aria-invalid": error ? true : undefined }), description && (_jsx("p", { id: `${id}-d`, className: "nv-form__help", children: description })), error && (_jsx("p", { id: `${id}-e`, className: "nv-form__error", children: error }))] }));
}
/** The buttons at the end of a form. Put the primary action last so it sits on the right. */
export function FormActions({ className, ...props }) {
    return _jsx("div", { className: cx("nv-form__actions", className), ...props });
}
