"use client";

// The sidebar shell shared by the workspace, insight and AI profile examples.
import { NeevMark } from "@/components/neev-mark";
import type { ReactNode } from "react";
import {
  Sidebar,
  SidebarFooter,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarItem,
  SidebarLayout,
  SidebarNav,
  SidebarTrigger,
  ThemeToggle,
  Toaster,
  TopBar,
  TopBarActions,
  TopBarTitle,
  UnderlineNav,
} from "neev";
import "./app-shell.css";

type Page = "billing" | "team" | "integrations" | "support" | "finance" | "marketing" | "projects" | "ai-profile" | "home" | "runs" | "workspace" | "notifications" | "account";

// The settings pages share one menu across the top, like tabs that are links.
const SETTINGS: { page: Page; href: string; label: string }[] = [
  { page: "billing", href: "../billing/", label: "Billing" },
  { page: "team", href: "../team/", label: "People" },
  { page: "workspace", href: "../workspace-settings/", label: "Company" },
  { page: "integrations", href: "../integrations/", label: "Integrations" },
  { page: "notifications", href: "../notification-settings/", label: "Notifications" },
  { page: "account", href: "../account/", label: "Account" },
  { page: "support", href: "../support/", label: "Support" },
];

export function AppShell({ page, title, description, actions, children }: { page: Page; title: string; description?: string; actions?: ReactNode; children: ReactNode }) {
  const inSettings = SETTINGS.some((x) => x.page === page);
  return (
    <SidebarLayout>
      <Sidebar label="Workspace">
        <SidebarHeader>
          <NeevMark className="shell__logo" />
          <span className="shell__studio nv-sidebar__hide-on-rail">
            <strong>Neev</strong>
            <span>Jaipur studio</span>
          </span>
        </SidebarHeader>
        <SidebarNav>
          <SidebarItem href="../dashboard/" icon="grid">Overview</SidebarItem>
          <SidebarItem href="../finance/" icon="rupee" active={page === "finance"}>Finance</SidebarItem>
          <SidebarItem href="../marketing/" icon="trending-up" active={page === "marketing"}>Marketing</SidebarItem>
          <SidebarItem href="../projects/" icon="layers" active={page === "projects"}>Projects</SidebarItem>
          <SidebarGroupLabel>AI</SidebarGroupLabel>
          <SidebarItem href="../assistant-home/" icon="arch" active={page === "home"}>Neev</SidebarItem>
          <SidebarItem href="../ai-chat/" icon="chat">Chats</SidebarItem>
          <SidebarItem href="../agent-runs/" icon="clock" active={page === "runs"}>Agent runs</SidebarItem>
          <SidebarItem href="../ai-profile/" icon="book" active={page === "ai-profile"}>What Neev remembers</SidebarItem>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarItem href="../billing/" icon="settings" active={inSettings && page !== "support"}>Settings</SidebarItem>
          <SidebarItem href="../support/" icon="life-buoy" active={page === "support"}>Help and support</SidebarItem>
        </SidebarNav>
        <SidebarFooter>
          <ThemeToggle />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <TopBar>
          <SidebarTrigger />
          <TopBarTitle description={description}>{title}</TopBarTitle>
          {actions && <TopBarActions>{actions}</TopBarActions>}
        </TopBar>
        <main className="shell__main">
          {inSettings && <UnderlineNav label="Settings" items={SETTINGS.map((x) => ({ label: x.label, href: x.href, current: x.page === page }))} />}
          {children}
        </main>
      </SidebarInset>
      <Toaster />
    </SidebarLayout>
  );
}
