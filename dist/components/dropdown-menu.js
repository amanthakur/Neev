"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, } from "react";
import { cx } from "../lib/cx.js";
import { arrowKey, useIsoLayoutEffect, useOutsidePress, usePosition } from "../lib/hooks.js";
import { Icon } from "../lib/icons.js";
import { Button } from "./button.js";
const MenuCtx = createContext(null);
const useMenu = () => {
    const ctx = useContext(MenuCtx);
    if (!ctx)
        throw new Error("Menu parts must be inside <DropdownMenu>.");
    return ctx;
};
/** A list of actions behind a button. Follows the WAI-ARIA menu button pattern: arrow keys, Home and End
 *  move between items, typing a letter jumps to an item, Escape closes and returns focus. */
export function DropdownMenu({ children }) {
    const [open, setOpen] = useState(false);
    const trigger = useRef(null);
    const menu = useRef(null);
    const focusOnOpen = useRef("first");
    const menuId = useId();
    const show = useCallback((focus) => {
        focusOnOpen.current = focus;
        setOpen(true);
    }, []);
    const hide = useCallback((returnFocus = true) => {
        setOpen(false);
        if (returnFocus)
            trigger.current?.focus();
    }, []);
    return _jsx(MenuCtx.Provider, { value: { open, show, hide, trigger, menu, focusOnOpen, menuId }, children: children });
}
/** A Button that opens the menu. Takes every Button prop; icon-only triggers need an aria-label. */
export function DropdownMenuTrigger({ onClick, onKeyDown, ...props }) {
    const { open, show, hide, trigger, menuId } = useMenu();
    return (_jsx(Button, { ref: trigger, id: `${menuId}-trigger`, "aria-haspopup": "menu", "aria-expanded": open, "aria-controls": open ? menuId : undefined, onClick: (e) => {
            onClick?.(e);
            if (open)
                hide();
            else
                show("first");
        }, onKeyDown: (e) => {
            onKeyDown?.(e);
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                show(e.key === "ArrowDown" ? "first" : "last");
            }
        }, ...props }));
}
const items = (menu) => Array.from(menu?.querySelectorAll('[role^="menuitem"]:not([aria-disabled="true"])') ?? []);
/** The menu itself. It opens in the browser's top layer, so table and card edges never clip it. */
export function DropdownMenuContent({ align = "start", side = "bottom", label, className, style, children, ...props }) {
    const { open, hide, trigger, menu, focusOnOpen, menuId } = useMenu();
    const typed = useRef({ text: "", at: 0 });
    // Show the popover before measuring it, so the position uses its real size.
    useIsoLayoutEffect(() => {
        const el = menu.current;
        if (!el)
            return;
        if (open) {
            if (!el.matches(":popover-open"))
                el.showPopover?.();
            const list = items(el);
            (focusOnOpen.current === "last" ? list[list.length - 1] : list[0])?.focus();
        }
        else if (el.matches?.(":popover-open")) {
            el.hidePopover?.();
        }
    }, [open]);
    const pos = usePosition(open, trigger, menu, { align, side });
    useOutsidePress(open, [menu, trigger], () => hide(false));
    useEffect(() => {
        if (!open)
            return;
        const onResize = () => hide(false);
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, [open, hide]);
    const onKeyDown = (e) => {
        const list = items(menu.current);
        const at = list.indexOf(document.activeElement);
        const go = (i) => list[(i + list.length) % list.length]?.focus();
        if (e.key === "ArrowDown")
            go(at + 1);
        else if (e.key === "ArrowUp")
            go(at - 1);
        else if (e.key === "Home")
            go(0);
        else if (e.key === "End")
            go(list.length - 1);
        else if (e.key === "Escape")
            hide();
        else if (e.key === "Tab")
            hide(false);
        else if (e.key.length === 1 && /\S/.test(e.key)) {
            const now = Date.now();
            typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
            const order = [...list.slice(at + 1), ...list.slice(0, at + 1)];
            order.find((el) => el.textContent?.trim().toLowerCase().startsWith(typed.current.text))?.focus();
        }
        else
            return;
        if (e.key !== "Tab")
            e.preventDefault();
    };
    return (_jsx("div", { ref: menu, id: menuId, role: "menu", "aria-label": label, "aria-labelledby": label ? undefined : `${menuId}-trigger`, popover: "manual", hidden: !open, tabIndex: -1, className: cx("nv-menu", className), "data-side": pos?.side ?? side, style: { ...style, top: pos?.top ?? -9999, left: pos?.left ?? -9999 }, onKeyDown: onKeyDown, ...props, children: children }));
}
function useActivate(onSelect, disabled, keepOpen = false) {
    const { hide } = useMenu();
    const run = () => {
        if (disabled)
            return;
        onSelect?.();
        if (!keepOpen)
            hide();
    };
    return {
        onClick: run,
        onKeyDown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                run();
            }
        },
    };
}
export function DropdownMenuItem({ onSelect, icon, shortcut, tone = "default", disabled, className, children, ...props }) {
    const activate = useActivate(onSelect, disabled);
    return (_jsxs("div", { role: "menuitem", tabIndex: -1, "aria-disabled": disabled || undefined, "data-tone": tone, className: cx("nv-menu__item", className), ...activate, ...props, children: [icon && _jsx(Icon, { name: icon }), _jsx("span", { className: "nv-menu__label", children: children }), shortcut && _jsx("kbd", { className: "nv-menu__shortcut", children: shortcut })] }));
}
/** An item that stays checked or unchecked, like "Show archived". The menu stays open. */
export function DropdownMenuCheckboxItem({ checked, onCheckedChange, disabled, className, children, ...props }) {
    const activate = useActivate(() => onCheckedChange(!checked), disabled, true);
    return (_jsxs("div", { role: "menuitemcheckbox", "aria-checked": checked, tabIndex: -1, "aria-disabled": disabled || undefined, className: cx("nv-menu__item", className), ...activate, ...props, children: [_jsx("span", { className: "nv-menu__mark", children: checked && _jsx(Icon, { name: "check" }) }), _jsx("span", { className: "nv-menu__label", children: children })] }));
}
/** One choice out of a few, inside a menu. The menu stays open, so people see what they picked. */
export function DropdownMenuRadioGroup({ label, value, onValueChange, options, layout = "list", className }) {
    const move = (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft")
            return;
        const all = items(e.currentTarget);
        const at = all.indexOf(document.activeElement);
        e.preventDefault();
        all[(at + (arrowKey(e) === "ArrowRight" ? 1 : -1) + all.length) % all.length]?.focus();
    };
    return (_jsx("div", { role: "group", "aria-label": label, "data-layout": layout, className: cx("nv-menu__choice", className), onKeyDown: layout === "row" ? move : undefined, children: options.map((o) => (_jsx(RadioItem, { checked: value === o.value, onSelect: () => onValueChange(o.value), icon: o.icon, row: layout === "row", children: o.label }, o.value))) }));
}
function RadioItem({ checked, onSelect, icon, row, children }) {
    const activate = useActivate(onSelect, false, true);
    return (_jsxs("div", { role: "menuitemradio", "aria-checked": checked, tabIndex: -1, className: "nv-menu__item", ...activate, children: [!row && _jsx("span", { className: "nv-menu__mark", children: checked && _jsx(Icon, { name: "check" }) }), icon && _jsx(Icon, { name: icon }), _jsx("span", { className: "nv-menu__label", children: children })] }));
}
export function DropdownMenuLabel({ className, ...props }) {
    return _jsx("div", { role: "presentation", className: cx("nv-menu__group-label", className), ...props });
}
export function DropdownMenuSeparator({ className, ...props }) {
    return _jsx("div", { role: "separator", className: cx("nv-menu__separator", className), ...props });
}
