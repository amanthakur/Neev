"use client";

import { Fragment, useRef, useState, type KeyboardEvent } from "react";
import { cx } from "../lib/cx.ts";
import { useIsoLayoutEffect } from "../lib/hooks.ts";
import { type IconName } from "../lib/icons.tsx";
import { Button } from "./button.tsx";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./dropdown-menu.tsx";
import { Tooltip } from "./tooltip.tsx";

export type ActionBarAction = {
  id: string;
  /** Said by screen readers and shown in the tooltip and the More menu. */
  label: string;
  icon: IconName;
  onSelect: () => void;
  disabled?: boolean;
  /** For toggles like Bold: true or false. Leave out for plain actions. */
  pressed?: boolean;
};
export type ActionBarItem = ActionBarAction | { id: string; divider: true };

export type ActionBarProps = {
  items: ActionBarItem[];
  /** Names the toolbar, like "Formatting". */
  label: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const isDivider = (x: ActionBarItem): x is { id: string; divider: true } => "divider" in x;

/** A row of icon buttons that moves what doesn't fit into a More menu. For editors, tables and
 *  panels where the space changes. Arrow keys move between buttons; Tab leaves the bar. */
export function ActionBar({ items, label, size, className }: ActionBarProps) {
  const bar = useRef<HTMLDivElement>(null);
  const sizes = useRef<{ button: number; divider: number; gap: number } | null>(null);
  const [shown, setShown] = useState(items.length);
  const [active, setActive] = useState(0);
  const signature = items.map((x) => x.id).join("|");

  useIsoLayoutEffect(() => {
    const el = bar.current;
    if (!el) return;
    const fit = () => {
      if (!sizes.current) {
        const button = el.querySelector<HTMLElement>(".nv-button");
        const divider = el.querySelector<HTMLElement>(".nv-action-bar__divider");
        const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
        if (!button) return;
        sizes.current = { button: button.offsetWidth, divider: divider?.offsetWidth ?? 1, gap };
      }
      const { button, divider, gap } = sizes.current;
      const width = el.clientWidth;
      const widths = items.map((x) => (isDivider(x) ? divider : button) + gap);
      const total = widths.reduce((a, b) => a + b, 0) - gap;
      if (total <= width) return setShown(items.length);
      let room = width - button; // space for the More button
      let count = 0;
      while (count < items.length && room - widths[count] >= 0) room -= widths[count++];
      while (count > 0 && isDivider(items[count - 1])) count--;
      setShown(count);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
     
  }, [signature]);

  const visible = items.slice(0, shown);
  const hidden = items.slice(shown).filter((x, i, all) => !(isDivider(x) && (i === 0 || i === all.length - 1)));
  const actions = visible.filter((x) => !isDivider(x)).length + (hidden.length ? 1 : 0);
  const stop = Math.min(active, Math.max(0, actions - 1));

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const buttons = [...(bar.current?.querySelectorAll<HTMLButtonElement>(":scope > .nv-action-bar__item > .nv-button, :scope > .nv-action-bar__item > span > .nv-button") ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const go: Record<string, number> = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: buttons.length - 1 };
    if (e.key in go) {
      e.preventDefault();
      const next = (go[e.key] + buttons.length) % buttons.length;
      setActive(next);
      buttons[next].focus();
    }
  };

  const order = visible.map((_, i) => visible.slice(0, i).filter((y) => !isDivider(y)).length);
  return (
    <div ref={bar} role="toolbar" aria-label={label} className={cx("nv-action-bar", className)} data-size={size} onKeyDown={onKeyDown}>
      {visible.map((x, i) => {
        if (isDivider(x)) return <span key={x.id} className="nv-action-bar__divider" aria-hidden="true" />;
        const index = order[i];
        return (
          <span key={x.id} className="nv-action-bar__item">
            <Tooltip content={x.label} describes={false}>
              <Button
                variant="ghost"
                size={size === "sm" ? "icon-sm" : size === "lg" ? "icon-lg" : "icon"}
                icon={x.icon}
                aria-label={x.label}
                aria-pressed={x.pressed}
                disabled={x.disabled}
                tabIndex={index === stop ? 0 : -1}
                onFocus={() => setActive(index)}
                onClick={x.onSelect}
              />
            </Tooltip>
          </span>
        );
      })}
      {hidden.length > 0 && (
        <span className="nv-action-bar__item">
          <DropdownMenu>
            <DropdownMenuTrigger
              variant="ghost"
              size={size === "sm" ? "icon-sm" : size === "lg" ? "icon-lg" : "icon"}
              icon="more"
              aria-label={`More ${label.toLowerCase()}`}
              tabIndex={actions - 1 === stop ? 0 : -1}
              onFocus={() => setActive(actions - 1)}
            />
            <DropdownMenuContent align="end" label={`More ${label.toLowerCase()}`}>
              {hidden.map((x) =>
                isDivider(x) ? (
                  <DropdownMenuSeparator key={x.id} />
                ) : (
                  <Fragment key={x.id}>
                    <DropdownMenuItem icon={x.icon} disabled={x.disabled} onSelect={x.onSelect}>
                      {x.label}
                      {x.pressed !== undefined && <span className="nv-sr-only">{x.pressed ? ", on" : ", off"}</span>}
                    </DropdownMenuItem>
                  </Fragment>
                ),
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </span>
      )}
    </div>
  );
}
