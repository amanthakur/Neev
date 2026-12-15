"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { Icon, type IconName } from "../lib/icons.tsx";

export type ToastTone = "neutral" | "success" | "error" | "warning" | "info";
export type ToastOptions = {
  description?: ReactNode;
  tone?: ToastTone;
  /** One button in the toast, like "Undo". */
  action?: { label: string; onClick: () => void };
  /** Up to two buttons, for flags that need a choice: "View order", "Dismiss". */
  actions?: { label: string; onClick: () => void }[];
  /** Bold fills the toast with its tone, for the few messages people must not miss. */
  appearance?: "subtle" | "bold";
  /** Milliseconds before it goes. Errors stay twice as long. Pass Infinity to keep it until closed. */
  duration?: number;
};
type ToastItem = ToastOptions & { id: number; title: ReactNode };

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function push(title: ReactNode, options: ToastOptions = {}) {
  const id = nextId++;
  items = [...items, { id, title, ...options }].slice(-5);
  emit();
  return id;
}

/** Shows a brief message in the corner. Name it after what just happened: "Order created".
 *  Put one <Toaster /> in your layout. */
export const toast = Object.assign(push, {
  success: (title: ReactNode, o: ToastOptions = {}) => push(title, { ...o, tone: "success" }),
  error: (title: ReactNode, o: ToastOptions = {}) => push(title, { ...o, tone: "error" }),
  warning: (title: ReactNode, o: ToastOptions = {}) => push(title, { ...o, tone: "warning" }),
  info: (title: ReactNode, o: ToastOptions = {}) => push(title, { ...o, tone: "info" }),
  dismiss: (id?: number) => {
    items = id === undefined ? [] : items.filter((t) => t.id !== id);
    emit();
  },
});

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const snapshot = () => items;
const empty: ToastItem[] = [];

const ICON: Record<ToastTone, IconName | null> = {
  neutral: null,
  success: "check-circle",
  error: "alert-circle",
  warning: "alert",
  info: "info",
};

function ToastCard({ item, paused }: { item: ToastItem; paused: boolean }) {
  const tone = item.tone ?? "neutral";
  const duration = item.duration ?? (tone === "error" ? 10000 : 5000);
  const left = useRef(duration);
  useEffect(() => {
    if (paused || !Number.isFinite(duration)) return;
    const start = Date.now();
    const t = setTimeout(() => toast.dismiss(item.id), left.current);
    return () => {
      clearTimeout(t);
      left.current -= Date.now() - start;
    };
  }, [paused, duration, item.id]);
  const icon = ICON[tone];
  const actions = [...(item.action ? [item.action] : []), ...(item.actions ?? [])].slice(0, 2);
  return (
    <li className="nv-toast" data-tone={tone} data-appearance={item.appearance === "bold" ? "bold" : undefined} data-actions={actions.length > 1 ? "" : undefined}>
      {icon && <Icon name={icon} className="nv-toast__icon" />}
      <div className="nv-toast__text">
        <p className="nv-toast__title">{item.title}</p>
        {item.description && <p className="nv-toast__description">{item.description}</p>}
      </div>
      {actions.length > 0 && (
        <div className="nv-toast__actions">
          {actions.map((a) => (
            <button
              key={a.label}
              type="button"
              className="nv-toast__action"
              onClick={() => {
                a.onClick();
                toast.dismiss(item.id);
              }}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
      <button type="button" className="nv-toast__close" aria-label="Dismiss" onClick={() => toast.dismiss(item.id)}>
        <Icon name="close" />
      </button>
    </li>
  );
}

/** Where toasts appear. Messages are read out by screen readers politely, without interrupting.
 *  Timers pause while the pointer or keyboard focus is on a toast. */
export function Toaster({ position = "bottom-right", className }: { position?: "bottom-right" | "bottom-center" | "top-right" | "top-center"; className?: string }) {
  const list = useSyncExternalStore(subscribe, snapshot, () => empty);
  const [paused, setPaused] = useState(false);
  return (
    <section aria-label="Notifications" className={cx("nv-toaster", className)} data-position={position}>
      <ol
        aria-live="polite"
        aria-relevant="additions text"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {list.map((item) => (
          <ToastCard key={item.id} item={item} paused={paused} />
        ))}
      </ol>
    </section>
  );
}
