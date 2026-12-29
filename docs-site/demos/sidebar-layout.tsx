"use client";

import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarItem,
  SidebarLayout,
  SidebarNav,
  SidebarTrigger,
  TopBar,
  TopBarTitle,
} from "@amanthakur/neev";

export default function SidebarLayoutDemo() {
  return (
    // In an app, SidebarLayout fills the screen. Here it is boxed in for the preview.
    <SidebarLayout className="demo-shell">
      <Sidebar label="Demo">
        <SidebarHeader>
          <strong className="demo-brand">Neev</strong>
        </SidebarHeader>
        <SidebarNav>
          <SidebarItem href="#" icon="grid" active>Overview</SidebarItem>
          <SidebarItem href="#" icon="bag" end={13}>Orders</SidebarItem>
          <SidebarItem href="#" icon="chart">Reports</SidebarItem>
        </SidebarNav>
        <SidebarFooter>
          <SidebarItem href="#" icon="settings">Settings</SidebarItem>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <TopBar>
          <SidebarTrigger />
          <TopBarTitle>Overview</TopBarTitle>
        </TopBar>
        <p className="demo-pad">Use the button in the top bar to fold the sidebar into a rail.</p>
      </SidebarInset>
    </SidebarLayout>
  );
}
