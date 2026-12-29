"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { cx } from "../lib/cx.ts";
import { arrowKey, useIsoLayoutEffect, useOutsidePress, usePosition, type Align } from "../lib/hooks.ts";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { Button, type ButtonProps } from "./button.tsx";

type MenuState = {
  open: boolean;
  /** Open, and say which item gets focus. */
  show: (focus: "first" | "last") => void;
  hide: (returnFocus?: boolean) => void;
  trigger: RefObject<HTMLButtonElement | null>;
  menu: RefObject<HTMLDivElement | null>;
  focusOnOpen: RefObject<"first" | "last">;
  menuId: string;
};
const MenuCtx = createContext<MenuState | null>(null);
const useMenu = () => {
  const ctx = useContext(MenuCtx);
  if (!ctx) throw new Error("Menu parts must be inside <DropdownMenu>.");
  return ctx;
};

/** A list of actions behind a button. Follows the WAI-ARIA menu button pattern: arrow keys, Home and End
 *  move between items, typing a letter jumps to an item, Escape closes and returns focus. */
export function DropdownMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const focusOnOpen = useRef<"first" | "last">("first");
  const menuId = useId();
  const show = useCallback((focus: "first" | "last") => {
    focusOnOpen.current = focus;
    setOpen(true);
  }, []);
  const hide = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) trigger.current?.focus();
  }, []);
  return <MenuCtx.Provider value={{ open, show, hide, trigger, menu, focusOnOpen, menuId }}>{children}</MenuCtx.Provider>;
}

/** A Button that opens the menu. Takes every Button prop; icon-only triggers need an aria-label. */
export function DropdownMenuTrigger({ onClick, onKeyDown, ...props }: ButtonProps) {
  const { open, show, hide, trigger, menuId } = useMenu();
  return (
    <Button
      ref={trigger}
      id={`${menuId}-trigger`}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? menuId : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (open) hide();
        else show("first");
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          show(e.key === "ArrowDown" ? "first" : "last");
        }
      }}
      {...props}
    />
  );
}

const items = (menu: HTMLElement | null) =>
  Array.from(menu?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])') ?? []);

export type DropdownMenuContentProps = ComponentProps<"div"> & { align?: Align; side?: "top" | "bottom"; label?: string };

/** The menu itself. It opens in the browser's top layer, so table and card edges never clip it. */
export function DropdownMenuContent({ align = "start", side = "bottom", label, className, style, children, ...props }: DropdownMenuContentProps) {
  const { open, hide, trigger, menu, focusOnOpen, menuId } = useMenu();
  const typed = useRef({ text: "", at: 0 });

  // Show the popover before measuring it, so the position uses its real size.
  useIsoLayoutEffect(() => {
    const el = menu.current;
    if (!el) return;
    if (open) {
      if (!el.matches(":popover-open")) el.showPopover?.();
      const list = items(el);
      (focusOnOpen.current === "last" ? list[list.length - 1] : list[0])?.focus();
    } else if (el.matches?.(":popover-open")) {
      el.hidePopover?.();
    }
  }, [open]);
  const pos = usePosition(open, trigger, menu, { align, side });

  useOutsidePress(open, [menu, trigger], () => hide(false));

  useEffect(() => {
    if (!open) return;
    const onResize = () => hide(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, hide]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = items(menu.current);
    const at = list.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => list[(i + list.length) % list.length]?.focus();
    if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(list.length - 1);
    else if (e.key === "Escape") hide();
    else if (e.key === "Tab") hide(false);
    else if (e.key.length === 1 && /\S/.test(e.key)) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
      const order = [...list.slice(at + 1), ...list.slice(0, at + 1)];
      order.find((el) => el.textContent?.trim().toLowerCase().startsWith(typed.current.text))?.focus();
    } else return;
    if (e.key !== "Tab") e.preventDefault();
  };

  return (
    <div
      ref={menu}
      id={menuId}
      role="menu"
      aria-label={label}
      aria-labelledby={label ? undefined : `${menuId}-trigger`}
      popover="manual"
      hidden={!open}
      tabIndex={-1}
      className={cx("nv-menu", className)}
      data-side={pos?.side ?? side}
      style={{ ...style, top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
      onKeyDown={onKeyDown}
      {...props}
    >
      {children}
    </div>
  );
}

type ItemProps = Omit<ComponentProps<"div">, "onSelect"> & {
  /** Runs when the item is chosen by click, Enter or Space. The menu then closes. */
  onSelect?: () => void;
  icon?: IconSource;
  /** A shortcut hint on the right. Visual only: wire up the shortcut yourself. */
  shortcut?: string;
  tone?: "default" | "danger";
  disabled?: boolean;
};

function useActivate(onSelect?: () => void, disabled?: boolean, keepOpen = false) {
  const { hide } = useMenu();
  const run = () => {
    if (disabled) return;
    onSelect?.();
    if (!keepOpen) hide();
  };
  return {
    onClick: run,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run();
      }
    },
  };
}

export function DropdownMenuItem({ onSelect, icon, shortcut, tone = "default", disabled, className, children, ...props }: ItemProps) {
  const activate = useActivate(onSelect, disabled);
  return (
    <div role="menuitem" tabIndex={-1} aria-disabled={disabled || undefined} data-tone={tone} className={cx("nv-menu__item", className)} {...activate} {...props}>
      {icon && <Icon name={icon} />}
      <span className="nv-menu__label">{children}</span>
      {shortcut && <kbd className="nv-menu__shortcut">{shortcut}</kbd>}
    </div>
  );
}

/** An item that stays checked or unchecked, like "Show archived". The menu stays open. */
export function DropdownMenuCheckboxItem({
  checked,
  onCheckedChange,
  disabled,
  className,
  children,
  ...props
}: Omit<ComponentProps<"div">, "onChange"> & { checked: boolean; onCheckedChange: (checked: boolean) => void; disabled?: boolean }) {
  const activate = useActivate(() => onCheckedChange(!checked), disabled, true);
  return (
    <div role="menuitemcheckbox" aria-checked={checked} tabIndex={-1} aria-disabled={disabled || undefined} className={cx("nv-menu__item", className)} {...activate} {...props}>
      <span className="nv-menu__mark">{checked && <Icon name="check" />}</span>
      <span className="nv-menu__label">{children}</span>
    </div>
  );
}

export type DropdownMenuRadioGroupProps<T extends string> = {
  /** What is being chosen, like "Theme". */
  label: string;
  value: T | undefined;
  onValueChange: (value: T) => void;
  options: { value: T; label: string; icon?: IconSource }[];
  /** "row" puts two to four short choices side by side. */
  layout?: "list" | "row";
  className?: string;
};

/** One choice out of a few, inside a menu. The menu stays open, so people see what they picked. */
export function DropdownMenuRadioGroup<T extends string>({ label, value, onValueChange, options, layout = "list", className }: DropdownMenuRadioGroupProps<T>) {
  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const all = items(e.currentTarget);
    const at = all.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    all[(at + (arrowKey(e) === "ArrowRight" ? 1 : -1) + all.length) % all.length]?.focus();
  };
  return (
    <div role="group" aria-label={label} data-layout={layout} className={cx("nv-menu__choice", className)} onKeyDown={layout === "row" ? move : undefined}>
      {options.map((o) => (
        <RadioItem key={o.value} checked={value === o.value} onSelect={() => onValueChange(o.value)} icon={o.icon} row={layout === "row"}>
          {o.label}
        </RadioItem>
      ))}
    </div>
  );
}

function RadioItem({ checked, onSelect, icon, row, children }: { checked: boolean; onSelect: () => void; icon?: IconSource; row: boolean; children: ReactNode }) {
  const activate = useActivate(onSelect, false, true);
  return (
    <div role="menuitemradio" aria-checked={checked} tabIndex={-1} className="nv-menu__item" {...activate}>
      {!row && <span className="nv-menu__mark">{checked && <Icon name="check" />}</span>}
      {icon && <Icon name={icon} />}
      <span className="nv-menu__label">{children}</span>
    </div>
  );
}

export function DropdownMenuLabel({ className, ...props }: ComponentProps<"div">) {
  return <div role="presentation" className={cx("nv-menu__group-label", className)} {...props} />;
}

export function DropdownMenuSeparator({ className, ...props }: ComponentProps<"div">) {
  return <div role="separator" className={cx("nv-menu__separator", className)} {...props} />;
}
