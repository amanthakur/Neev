"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { cloneElement, useEffect, useId, useMemo, useRef, useState, } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { useControllable, useFloating, useIsoLayoutEffect, useOutsidePress } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
import { Button } from "./button.js";
import { ProgressDots } from "./progress.js";
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
/** A small panel next to the control that opened it, for filters, settings or details. People can
 *  still use the rest of the page. Escape or a press outside closes it, and focus returns to the
 *  control. For a choice of actions, use a DropdownMenu; for something people must answer, a Dialog. */
export function Popup({ trigger, children, label, open, defaultOpen = false, onOpenChange, placement, autoFocus = true, arrow, className }) {
    const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
    // The trigger reports its element through state, so render never touches a ref.
    const [anchorEl, setAnchorEl] = useState(null);
    const anchor = useMemo(() => ({ current: anchorEl }), [anchorEl]);
    const panel = useRef(null);
    const id = useId();
    const pos = useFloating(isOpen, anchor, panel, { side: placement?.side ?? "bottom", align: placement?.align ?? "start", offset: arrow ? 10 : 6 });
    const close = () => setOpen(false);
    useOutsidePress(isOpen, [panel, anchor], close);
    const wasOpen = useRef(false);
    useIsoLayoutEffect(() => {
        if (isOpen) {
            const first = autoFocus ? panel.current?.querySelector(FOCUSABLE) : null;
            (first ?? panel.current)?.focus();
        }
        else if (wasOpen.current) {
            // Closing from inside (Escape, a close button) returns focus to the trigger. A press outside
            // leaves focus where people pressed.
            const active = document.activeElement;
            if (!active || active === document.body || panel.current?.contains(active))
                anchor.current?.focus();
        }
        wasOpen.current = isOpen;
    }, [isOpen]);
    return (_jsxs(_Fragment, { children: [trigger({
                ref: setAnchorEl,
                "aria-expanded": isOpen,
                "aria-haspopup": "dialog",
                "aria-controls": isOpen ? id : undefined,
                onClick: () => setOpen(!isOpen),
            }), _jsx("div", { ref: panel, id: id, role: "dialog", "aria-label": label, popover: "manual", tabIndex: -1, className: cx("nv-popup", className), "data-side": pos.side, "data-arrow": arrow ? "" : undefined, style: { top: pos.top, left: pos.left }, onKeyDown: (e) => {
                    if (e.key === "Escape") {
                        e.stopPropagation();
                        close();
                    }
                }, children: isOpen && (typeof children === "function" ? children(close) : children) })] }));
}
/** A popup with an arrow that explains the thing it points at, like a short how-to beside a
 *  setting. A Popup with a pointer and an easier API: wrap the control. */
export function InlineDialog({ children, content, label, open, defaultOpen, onOpenChange, placement = { side: "bottom", align: "center" }, className }) {
    return (_jsx(Popup, { label: label, open: open, defaultOpen: defaultOpen, onOpenChange: onOpenChange, placement: placement, arrow: true, autoFocus: false, className: cx("nv-inline-dialog", className), trigger: (p) => cloneElement(children, {
            ...p,
            onClick: () => {
                children.props.onClick?.();
                p.onClick();
            },
        }), children: content }));
}
/** A panel that slides in from an edge, over the page, for a task that needs more room than a
 *  popup but keeps people in context: order details, filters on a phone, a settings panel.
 *  Focus stays inside until it closes. */
export function Drawer({ open, onOpenChange, title, description, children, footer, side = "right", size = "md", className }) {
    const tr = useLabels();
    const ref = useRef(null);
    const returnTo = useRef(null);
    const titleId = useId();
    const descId = useId();
    useEffect(() => {
        const d = ref.current;
        if (!d)
            return;
        if (open && !d.open) {
            returnTo.current = document.activeElement;
            d.showModal();
        }
        else if (!open && d.open)
            d.close();
    }, [open]);
    return (_jsx("dialog", { ref: ref, className: cx("nv-drawer", className), "data-side": side, "data-size": size, "aria-labelledby": titleId, "aria-describedby": description ? descId : undefined, onClose: () => {
            onOpenChange(false);
            returnTo.current?.focus();
        }, onCancel: (e) => {
            e.preventDefault();
            onOpenChange(false);
        }, onClick: (e) => e.target === e.currentTarget && onOpenChange(false), children: open && (_jsxs("div", { className: "nv-drawer__box", children: [_jsxs("div", { className: "nv-drawer__head", children: [_jsxs("div", { className: "nv-drawer__titles", children: [_jsx("h2", { id: titleId, className: "nv-drawer__title", children: title }), description && (_jsx("p", { id: descId, className: "nv-drawer__description", children: description }))] }), _jsx("button", { type: "button", className: "nv-drawer__close", "aria-label": tr("Close"), onClick: () => onOpenChange(false), children: _jsx(Icon, { name: "close" }) })] }), _jsx("div", { className: "nv-drawer__body", children: children }), footer && _jsx("footer", { className: "nv-drawer__foot", children: footer })] })) }));
}
/** A short tour that dims the page and lights up one thing at a time, with a card that explains it.
 *  Use it for two to five steps, once, after a real change. People can skip at any point. */
export function Spotlight({ steps, open, onClose, startAt = 0, className }) {
    const tr = useLabels();
    const [index, setIndex] = useState(startAt);
    const [rect, setRect] = useState(null);
    const [cardSize, setCardSize] = useState({ w: 320, h: 200 });
    const dialog = useRef(null);
    const card = useRef(null);
    const titleId = useId();
    const step = steps[index];
    const [prevOpen, setPrevOpen] = useState(open);
    if (prevOpen !== open) {
        setPrevOpen(open);
        if (open)
            setIndex(startAt);
    }
    // Open before the focus effect below runs, so focus lands on Next rather than the first button.
    useIsoLayoutEffect(() => {
        const d = dialog.current;
        if (!d)
            return;
        if (open && !d.open)
            d.showModal();
        else if (!open && d.open)
            d.close();
    }, [open]);
    // Find the target, scroll it into view, and keep its box up to date.
    useIsoLayoutEffect(() => {
        if (!open || !step)
            return;
        const el = typeof step.target === "string" ? document.querySelector(step.target) : step.target.current;
        if (!el) {
            setRect(null);
            return;
        }
        el.scrollIntoView?.({ block: "center", inline: "nearest" });
        let frame = 0;
        const measure = () => {
            const r = el.getBoundingClientRect();
            setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
            if (card.current)
                setCardSize({ w: card.current.offsetWidth, h: card.current.offsetHeight });
        };
        const schedule = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(measure);
        };
        measure();
        window.addEventListener("resize", schedule);
        window.addEventListener("scroll", schedule, true);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("resize", schedule);
            window.removeEventListener("scroll", schedule, true);
        };
    }, [open, index, step]);
    useIsoLayoutEffect(() => {
        if (open)
            card.current?.querySelector(".nv-spotlight__next")?.focus();
    }, [open, index]);
    const pad = 6;
    const hole = rect && { top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 };
    // The card goes below the target when there is room, above it otherwise, kept on screen.
    let cardPos;
    if (hole && typeof window !== "undefined") {
        const below = hole.top + hole.height + 12;
        const top = below + cardSize.h < window.innerHeight - 8 ? below : Math.max(8, hole.top - 12 - cardSize.h);
        const left = Math.min(Math.max(8, hole.left), window.innerWidth - cardSize.w - 8);
        cardPos = { top, left };
    }
    const last = index === steps.length - 1;
    return (_jsx("dialog", { ref: dialog, className: cx("nv-spotlight", className), "aria-labelledby": titleId, onCancel: (e) => {
            e.preventDefault();
            onClose("skip");
        }, children: open && step && (_jsxs(_Fragment, { children: [_jsx("div", { className: "nv-spotlight__hole", "aria-hidden": "true", style: hole ?? { top: "50%", left: "50%", width: 0, height: 0 } }), _jsxs("div", { ref: card, className: "nv-spotlight__card", style: cardPos ?? undefined, "data-centred": cardPos ? undefined : "", children: [step.image && _jsx("div", { className: "nv-spotlight__image", children: step.image }), _jsx("h2", { id: titleId, className: "nv-spotlight__title", children: step.title }), _jsx("div", { className: "nv-spotlight__content", children: step.content }), _jsxs("div", { className: "nv-spotlight__foot", children: [steps.length > 1 && _jsx(ProgressDots, { count: steps.length, selected: index, size: "sm", label: tr("Step") }), _jsxs("div", { className: "nv-spotlight__buttons", children: [!last && (_jsx(Button, { size: "sm", variant: "ghost", onClick: () => onClose("skip"), children: tr("Skip") })), index > 0 && (_jsx(Button, { size: "sm", onClick: () => setIndex(index - 1), children: tr("Back") })), _jsx(Button, { size: "sm", variant: "primary", className: "nv-spotlight__next", onClick: () => (last ? onClose("done") : setIndex(index + 1)), children: last ? tr("Done") : tr("Next") })] })] })] })] })) }));
}
