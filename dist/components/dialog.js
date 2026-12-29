"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useId, useRef } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { useControllable } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
import { Button } from "./button.js";
const DialogCtx = createContext(null);
const useDialog = () => {
    const ctx = useContext(DialogCtx);
    if (!ctx)
        throw new Error("Dialog parts must be inside <Dialog>.");
    return ctx;
};
/** A modal window for a short task or a decision. Built on the browser's <dialog>, which keeps focus
 *  inside, closes on Escape and hides the rest of the page from screen readers. */
export function Dialog({ open, defaultOpen = false, onOpenChange, children }) {
    const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
    const id = useId();
    return (_jsx(DialogCtx.Provider, { value: { open: isOpen, setOpen, titleId: `${id}-title`, descriptionId: `${id}-description` }, children: children }));
}
/** A Button that opens the dialog. Takes every Button prop. */
export function DialogTrigger({ onClick, ...props }) {
    const { open, setOpen } = useDialog();
    return (_jsx(Button, { "aria-haspopup": "dialog", "aria-expanded": open, onClick: (e) => {
            onClick?.(e);
            setOpen(true);
        }, ...props }));
}
export function DialogContent({ title, description, showClose = true, size = "md", appearance = "default", className, children, ...props }) {
    const tr = useLabels();
    const { open, setOpen, titleId, descriptionId } = useDialog();
    const ref = useRef(null);
    const returnTo = useRef(null);
    useEffect(() => {
        const dialog = ref.current;
        if (!dialog)
            return;
        if (open && !dialog.open) {
            returnTo.current = document.activeElement;
            dialog.showModal();
        }
        else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);
    return (_jsx("dialog", { ref: ref, className: cx("nv-dialog", className), "data-size": size, "data-appearance": appearance !== "default" ? appearance : undefined, "aria-labelledby": titleId, "aria-describedby": description ? descriptionId : undefined, onClose: () => {
            setOpen(false);
            returnTo.current?.focus();
        }, onCancel: (e) => {
            e.preventDefault();
            setOpen(false);
        }, onClick: (e) => {
            // A click on the backdrop lands on the <dialog> itself, outside its inner box.
            if (e.target === e.currentTarget)
                setOpen(false);
        }, ...props, children: open && (_jsxs("div", { className: "nv-dialog__box", children: [_jsxs("div", { className: "nv-dialog__header", children: [_jsxs("h2", { id: titleId, className: "nv-dialog__title", children: [appearance !== "default" && _jsx(Icon, { name: appearance === "danger" ? "alert-circle" : "alert", className: "nv-dialog__title-icon" }), title] }), description && (_jsx("p", { id: descriptionId, className: "nv-dialog__description", children: description }))] }), children, showClose && (_jsx("button", { type: "button", className: "nv-dialog__close", "aria-label": tr("Close"), onClick: () => setOpen(false), children: _jsx(Icon, { name: "close" }) }))] })) }));
}
/** The row of buttons at the bottom. Primary action last, so it sits on the right. */
export function DialogFooter({ className, ...props }) {
    return _jsx("div", { className: cx("nv-dialog__footer", className), ...props });
}
/** A Button that closes the dialog. */
export function DialogClose({ onClick, ...props }) {
    const { setOpen } = useDialog();
    return (_jsx(Button, { onClick: (e) => {
            onClick?.(e);
            setOpen(false);
        }, ...props }));
}
