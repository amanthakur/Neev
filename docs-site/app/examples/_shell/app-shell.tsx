"use client";

// The shell every example app page shares: one menu, one search, one account button.
import { useEffect, useState, type ReactNode } from "react";
import {
  NeevWordmark,
  NeevIcon,
  Avatar,
  Button,
  CommandMenu,
  Popup,
  Sidebar,
  SidebarFooter,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarItem,
  SidebarLayout,
  SidebarNav,
  SidebarTrigger,
  SkipLink,
  ThemeToggle,
  Toaster,
  TopBar,
  TopBarActions,
  TopBarTitle,
  UnderlineNav,
  type IconSource,
} from "@amanthakur/neev";
import { brain, history, kanban, megaphone } from "@amanthakur/neev/icons";
import "./app-shell.css";

export type Page = "overview" | "billing" | "team" | "integrations" | "support" | "finance" | "marketing" | "projects" | "ai-profile" | "home" | "chats" | "runs" | "workspace" | "notifications" | "account";

// The settings pages share one menu across the top, like tabs that are links.
const SETTINGS: { page: Page; href: string; label: string }[] = [
  { page: "account", href: "../account/", label: "Account" },
  { page: "workspace", href: "../workspace-settings/", label: "Company" },
  { page: "team", href: "../team/", label: "People" },
  { page: "billing", href: "../billing/", label: "Billing" },
  { page: "integrations", href: "../integrations/", label: "Connected apps" },
  { page: "notifications", href: "../notification-settings/", label: "Notifications" },
];

const WORK: { page: Page; href: string; label: string; icon: IconSource; end?: number }[] = [
  { page: "overview", href: "../dashboard/", label: "Overview", icon: "grid" },
  { page: "finance", href: "../finance/", label: "Finance", icon: "rupee" },
  { page: "marketing", href: "../marketing/", label: "Marketing", icon: megaphone },
  { page: "projects", href: "../projects/", label: "Projects", icon: kanban },
];
const AI: typeof WORK = [
  { page: "home", href: "../assistant-home/", label: "Ask Neev", icon: "arch" },
  { page: "chats", href: "../ai-chat/", label: "Chats", icon: "chat" },
  { page: "runs", href: "../agent-runs/", label: "Agent runs", icon: history, end: 2 },
  { page: "ai-profile", href: "../ai-profile/", label: "Memory", icon: brain },
];

const go = (href: string) => () => window.location.assign(href);

/** Search for a page from anywhere, with the button or ⌘K. */
function Search() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <>
      <Button className="hide-sm" variant="ghost" size="icon" icon="search" aria-label="Search, Command K" onClick={() => setOpen(true)} />
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        label="Search the studio"
        placeholder="Search pages and settings"
        groups={[
          { title: "Pages", items: [...WORK, ...AI].map((x) => ({ id: x.page, label: x.label, icon: x.icon, onSelect: go(x.href) })) },
          { title: "Settings", items: SETTINGS.map((x) => ({ id: `s-${x.page}`, label: x.label, icon: "settings" as const, onSelect: go(x.href) })) },
        ]}
      />
    </>
  );
}

function Account() {
  return (
    <Popup
      label="Your account"
      placement={{ side: "top", align: "start" }}
      trigger={(p) => (
        <button {...p} type="button" className="shell__me">
          <Avatar name="Meera Iyer" size="sm" decorative />
          <span className="nv-sidebar__hide-on-rail">Meera Iyer</span>
        </button>
      )}
    >
      <div className="shell__account">
        <p>
          <strong>Meera Iyer</strong>
          <span>meera@neevstudio.in</span>
        </p>
        <ThemeToggle showLabels />
        <nav aria-label="Account">
          <a className="shell__link" href="../account/">Account settings</a>
          <a className="shell__link" href="../support/">Help and support</a>
          <a className="shell__link" href="../sign-in/">Sign out</a>
        </nav>
      </div>
    </Popup>
  );
}

export function AppShell({ page, title, description, actions, bare, children }: { page: Page; title?: string; description?: string; actions?: ReactNode; /** The page brings its own layout, like a chat. */ bare?: boolean; children: ReactNode }) {
  const inSettings = SETTINGS.some((x) => x.page === page);
  return (
    <SidebarLayout>
      <SkipLink />
      <Sidebar label="Studio">
        <SidebarHeader>
          <a className="shell__home" href="../dashboard/" aria-label="Neev, overview">
            <NeevIcon size={28} />
            <NeevWordmark size={14} className="nv-sidebar__hide-on-rail" />
          </a>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarNav>
          {WORK.map((x) => (
            <SidebarItem key={x.page} href={x.href} icon={x.icon} active={page === x.page}>{x.label}</SidebarItem>
          ))}
          <SidebarGroupLabel>Assistant</SidebarGroupLabel>
          {AI.map((x) => (
            <SidebarItem key={x.page} href={x.href} icon={x.icon} end={x.end} active={page === x.page}>{x.label}</SidebarItem>
          ))}
        </SidebarNav>
        <SidebarFooter>
          <SidebarItem href="../account/" icon="settings" active={inSettings}>Settings</SidebarItem>
          <Account />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        {bare ? (
          children
        ) : (
          <>
            <TopBar>
              <SidebarTrigger />
              <TopBarTitle description={inSettings ? undefined : description}>{inSettings ? "Settings" : title}</TopBarTitle>
              <TopBarActions>
                <Search />
                {actions}
              </TopBarActions>
            </TopBar>
            <main id="content" tabIndex={-1} className="shell__main">
              {inSettings && <UnderlineNav label="Settings" items={SETTINGS.map((x) => ({ label: x.label, href: x.href, current: x.page === page }))} />}
              {children}
            </main>
          </>
        )}
      </SidebarInset>
      <Toaster />
    </SidebarLayout>
  );
}

/** A heading and its content, straight on the page. */
export function Section({ title, description, action, className, children }: { title: string; description?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={className ? `sec ${className}` : "sec"} aria-label={title}>
      <header className="sec__head">
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
