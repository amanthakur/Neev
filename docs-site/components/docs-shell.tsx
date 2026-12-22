"use client";

import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Button,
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
} from "neev";
import { NeevMark } from "@/components/neev-mark";
import { REPO, nav } from "@/lib/nav";

/** The docs site runs on Neev's own sidebar layout. */
export function DocsShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const here = (href: string) => (path.endsWith("/") ? path : `${path}/`) === href || (href === "/" && path === "/");
  return (
    <SidebarLayout>
      <Sidebar label="Docs">
        <SidebarHeader>
          <Link href="/" className="brand">
            <NeevMark className="brand__mark" />
            <strong className="brand__text nv-sidebar__hide-on-rail">Neev</strong>
          </Link>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarNav label="Docs">
          {nav.map((group) => (
            <Fragment key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              {group.links.map((l) => (
                <SidebarItem key={l.href} as={Link} href={l.href} active={here(l.href)} className="nav-item">
                  {l.label}
                </SidebarItem>
              ))}
            </Fragment>
          ))}
        </SidebarNav>
        <SidebarFooter>
          <ThemeToggle />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="docs-bar">
          <SidebarTrigger />
          <span className="docs-bar__name">Neev</span>
          <Button href={REPO} variant="ghost" size="sm">
            GitHub
          </Button>
        </header>
        <main id="content" className="docs-main">
          {children}
        </main>
      </SidebarInset>
      <Toaster />
    </SidebarLayout>
  );
}
