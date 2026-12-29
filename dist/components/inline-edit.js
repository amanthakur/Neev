"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useRef, useState } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { useControllable, useIsoLayoutEffect } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
/** Text people can change where it is, without a separate form: a title, a price, a note.
 *  Press the text (or Enter on it) to edit; Enter confirms, Escape cancels. */
export function InlineEdit({ label, showLabel, value, defaultValue = "", onConfirm, onCancel, validate, multiline, placeholder: placeholderProp, readView, confirmOnBlur = true, hideActions, startEditing = false, disabled, className, }) {
    const tr = useLabels();
    const placeholder = placeholderProp === undefined ? tr("Add a value") : placeholderProp;
    const [saved, setSaved] = useControllable(value, defaultValue);
    const [editing, setEditing] = useState(startEditing);
    const [draft, setDraft] = useState(saved);
    const [error, setError] = useState();
    const [saving, setSaving] = useState(false);
    const field = useRef(null);
    const readButton = useRef(null);
    const wrap = useRef(null);
    const labelId = useId();
    const errorId = useId();
    const returnFocus = useRef(false);
    useIsoLayoutEffect(() => {
        if (editing) {
            field.current?.focus();
            field.current?.select();
        }
        else if (returnFocus.current) {
            returnFocus.current = false;
            readButton.current?.focus();
        }
    }, [editing]);
    // The field is disabled while it saves, which drops focus. If saving fails, hand it back, so
    // people can fix the text or press Escape straight away.
    const failed = useRef(false);
    useIsoLayoutEffect(() => {
        if (saving || !failed.current)
            return;
        failed.current = false;
        field.current?.focus();
    }, [saving]);
    const start = () => {
        if (disabled)
            return;
        setDraft(saved);
        setError(undefined);
        setEditing(true);
    };
    const cancel = (focus = true) => {
        returnFocus.current = focus;
        setEditing(false);
        setError(undefined);
        onCancel?.();
    };
    const confirm = async (focus = true) => {
        if (saving)
            return;
        const problem = validate?.(draft);
        if (problem) {
            setError(problem);
            return;
        }
        if (draft === saved)
            return cancel(focus);
        setSaving(true);
        const result = await onConfirm?.(draft);
        failed.current = typeof result === "string";
        setSaving(false);
        if (typeof result === "string") {
            setError(result);
            return;
        }
        setSaved(draft);
        returnFocus.current = focus;
        setEditing(false);
    };
    const shownLabel = showLabel ? (_jsx("span", { id: labelId, className: "nv-label nv-inline-edit__label", children: label })) : null;
    if (!editing) {
        return (_jsxs("div", { className: cx("nv-inline-edit", className), "data-disabled": disabled ? "" : undefined, children: [shownLabel, _jsxs("button", { ref: readButton, type: "button", className: "nv-inline-edit__read", onClick: start, disabled: disabled, "data-empty": saved ? undefined : "", children: [_jsxs("span", { className: "nv-inline-edit__value", children: [saved ? (readView ? readView(saved) : saved) : placeholder, _jsxs("span", { className: "nv-sr-only", children: [tr(", edit"), " ", label] })] }), _jsx(Icon, { name: "pen", className: "nv-inline-edit__pen" })] })] }));
    }
    const Field = multiline ? "textarea" : "input";
    return (_jsxs("div", { ref: wrap, className: cx("nv-inline-edit", className), "data-editing": "", onBlur: (e) => {
            if (!confirmOnBlur || wrap.current?.contains(e.relatedTarget))
                return;
            void confirm(false);
        }, children: [shownLabel, _jsxs("div", { className: "nv-inline-edit__edit", children: [_jsx(Field, { ref: field, className: cx("nv-field", multiline && "nv-textarea"), value: draft, "aria-label": showLabel ? undefined : label, "aria-labelledby": showLabel ? labelId : undefined, "aria-invalid": error ? true : undefined, "aria-describedby": error ? errorId : undefined, readOnly: saving, "aria-busy": saving || undefined, onChange: (e) => {
                            setDraft(e.target.value);
                            if (error)
                                setError(validate?.(e.target.value));
                        }, onKeyDown: (e) => {
                            if (e.key === "Escape") {
                                e.preventDefault();
                                if (!saving)
                                    cancel();
                            }
                            else if (e.key === "Enter" && (!multiline || e.metaKey || e.ctrlKey)) {
                                e.preventDefault();
                                void confirm();
                            }
                        } }), !hideActions && (_jsxs("div", { className: "nv-inline-edit__actions", children: [_jsx("button", { type: "button", className: "nv-inline-edit__action", "aria-label": tr("Confirm"), "aria-disabled": saving || undefined, onClick: () => void confirm(), children: _jsx(Icon, { name: saving ? "loader" : "check", className: saving ? "nv-spin" : undefined }) }), _jsx("button", { type: "button", className: "nv-inline-edit__action", "aria-label": tr("Cancel"), "aria-disabled": saving || undefined, onClick: () => !saving && cancel(), children: _jsx(Icon, { name: "close" }) })] }))] }), error && (_jsxs("p", { id: errorId, className: "nv-inline-edit__error", role: "alert", children: [_jsx(Icon, { name: "alert-circle" }), error] }))] }));
}
