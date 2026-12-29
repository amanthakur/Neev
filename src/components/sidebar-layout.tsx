"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { Icon, type IconSource } from "../lib/icons.tsx";

type SidebarState = { drawer: boolean; setDrawer: (v: boolean) => void; collapsed: boolean; setCollapsed: (v: boolean) => void };
const SidebarCtx = createContext<SidebarState | null>(null);

export function useSidebar() {
  const ctx = useContext(SidebarCtx);
  if (!ctx) throw new Error("useSidebar must be used inside <SidebarLayout>.");
  return ctx;
}

/** The app shell: a sidebar and a main area. Below 900px the sidebar becomes a drawer opened by
 *  <SidebarTrigger />. On wider screens the same button folds it into a rail of icons. */
export function SidebarLayout({ defaultCollapsed = false, className, ...props }: ComponentProps<"div"> & { defaultCollapsed?: boolean }) {
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const value = useMemo(() => ({ drawer, setDrawer, collapsed, setCollapsed }), [drawer, collapsed]);
  return (
    <SidebarCtx.Provider value={value}>
      <div className={cx("nv-shell", className)} data-collapsed={collapsed || undefined} {...props} />
    </SidebarCtx.Provider>
  );
}

/** The sidebar. Its content shows in a fixed column on desktop and in a drawer on phones. */
export function Sidebar({ label: labelProp, className, children }: { label?: string; className?: string; children: ReactNode }) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Main") : labelProp;
  const { drawer, setDrawer } = useSidebar();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (drawer && !d.open) d.showModal();
    if (!drawer && d.open) d.close();
  }, [drawer]);
  return (
    <>
      <aside className={cx("nv-sidebar", className)} aria-label={label}>
        <div className="nv-sidebar__inner">{children}</div>
      </aside>
      <dialog
        ref={ref}
        className={cx("nv-sidebar-drawer", className)}
        aria-label={tr("{label} menu", { label })}
        onClose={() => setDrawer(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setDrawer(false);
          // Choosing a page closes the drawer.
          if ((e.target as HTMLElement).closest("a, .nv-sidebar__item")) setDrawer(false);
        }}
      >
        {drawer && (
          <div className="nv-sidebar__inner">
            <button type="button" className="nv-sidebar-drawer__close" aria-label={tr("Close menu")} onClick={() => setDrawer(false)}>
              <Icon name="close" />
            </button>
            {children}
          </div>
        )}
      </dialog>
    </>
  );
}

export function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("nv-sidebar__header", className)} {...props} />;
}

export function SidebarNav({ label: labelProp, className, ...props }: ComponentProps<"nav"> & { label?: string }) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Main") : labelProp;
  const ref = useRef<HTMLElement>(null);
  const last = useRef<Element | null>(null);
  // A long list can hold the current page far down. Bring it into view when it changes, but never move
  // the page itself.
  useEffect(() => {
    const now = ref.current?.querySelector('[aria-current="page"]') ?? null;
    if (!now || now === last.current) return;
    last.current = now;
    const box = ref.current!.closest(".nv-sidebar__inner");
    if (!box) return;
    // The drawer opens just after this, so wait until there is something to measure.
    requestAnimationFrame(() => {
      const [a, b] = [now.getBoundingClientRect(), box.getBoundingClientRect()];
      if (a.height && (a.top < b.top || a.bottom > b.bottom)) box.scrollTop += a.top - b.top - (b.height - a.height) / 2;
    });
  });
  return <nav ref={ref} aria-label={label} className={cx("nv-sidebar__nav", className)} {...props} />;
}

/** A small heading between groups of links. Hidden while the sidebar is a rail. */
export function SidebarGroupLabel({ className, ...props }: ComponentProps<"p">) {
  return <p className={cx("nv-sidebar__group", className)} {...props} />;
}

export type SidebarItemProps = Omit<ComponentProps<"a">, "children"> & {
  icon?: IconSource;
  /** Marks the current page (aria-current="page"). */
  active?: boolean;
  /** A count on the right. */
  end?: ReactNode;
  /** Your router's link component, for example Next.js Link. Defaults to <a>. */
  as?: ElementType;
  children: ReactNode;
};

/** One link in the sidebar. On the rail only the icon shows; the name stays for screen readers and as a tooltip. */
export function SidebarItem({ icon, active, end, as: Comp = "a", className, children, ...props }: SidebarItemProps) {
  return (
    <Comp
      className={cx("nv-sidebar__item", className)}
      aria-current={active ? "page" : undefined}
      title={typeof children === "string" ? children : undefined}
      {...props}
    >
      {icon && <Icon name={icon} />}
      <span className="nv-sidebar__label">{children}</span>
      {end !== undefined && <span className="nv-sidebar__end">{end}</span>}
    </Comp>
  );
}

export function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("nv-sidebar__footer", className)} {...props} />;
}

/** Opens the drawer on phones and folds the sidebar into a rail on desktop. */
export function SidebarTrigger({ className, ...props }: ComponentProps<"button">) {
  const tr = useLabels();
  const { drawer, setDrawer, collapsed, setCollapsed } = useSidebar();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return (
    <button
      type="button"
      className={cx("nv-sidebar-trigger", className)}
      aria-label={wide ? (collapsed ? tr("Expand sidebar") : tr("Collapse sidebar")) : tr("Open menu")}
      aria-expanded={wide ? !collapsed : drawer}
      onClick={() => (wide ? setCollapsed(!collapsed) : setDrawer(true))}
      {...props}
    >
      <Icon name="panel" />
    </button>
  );
}

/** The main area beside the sidebar. */
export function SidebarInset({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("nv-shell__main", className)} {...props} />;
}

/** The sticky bar at the top of the main area. It blurs what scrolls under it, and turns solid for
 *  people who ask for less transparency. */
export function TopBar({ className, ...props }: ComponentProps<"header">) {
  return <header className={cx("nv-topbar", className)} {...props} />;
}

/** The page title, as the page's h1, with an optional line under it. */
export function TopBarTitle({ description, className, children, ...props }: ComponentProps<"div"> & { description?: ReactNode }) {
  return (
    <div className={cx("nv-topbar__title", className)} {...props}>
      <h1>{children}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}

export function TopBarActions({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("nv-topbar__actions", className)} {...props} />;
}
