"use client";

// The sidebar shell shared by the Billing, Team, Integrations and Support examples.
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
} from "neev";
import "./app-shell.css";

type Page = "billing" | "team" | "integrations" | "support";

export function AppShell({ page, title, description, actions, children }: { page: Page; title: string; description?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <SidebarLayout>
      <Sidebar label="Workspace">
        <SidebarHeader>
          <span className="shell__logo" aria-hidden="true">n</span>
          <span className="shell__studio nv-sidebar__hide-on-rail">
            <strong>Neev</strong>
            <span>Jaipur studio</span>
          </span>
        </SidebarHeader>
        <SidebarNav>
          <SidebarItem href="../dashboard/" icon="grid">Overview</SidebarItem>
          <SidebarItem href="../ai-chat/" icon="spark">Ask Neev</SidebarItem>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarItem href="../team/" icon="users" active={page === "team"}>Team</SidebarItem>
          <SidebarItem href="../billing/" icon="credit" active={page === "billing"}>Billing</SidebarItem>
          <SidebarItem href="../integrations/" icon="plug" active={page === "integrations"}>Integrations</SidebarItem>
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
        <main className="shell__main">{children}</main>
      </SidebarInset>
      <Toaster />
    </SidebarLayout>
  );
}
