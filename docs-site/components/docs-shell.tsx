"use client";

import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  NeevWordmark,
  NeevIcon,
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
  SkipLink,
  ThemeToggle,
  Toaster,
} from "@amanthakur/neev";
import { REPO, nav } from "@/lib/nav";
import { DocsSearch } from "./docs-search";

/** The docs site runs on Neev's own sidebar layout. */
export function DocsShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const here = (href: string) => (path.endsWith("/") ? path : `${path}/`) === href || (href === "/" && path === "/");
  return (
    <SidebarLayout>
      <SkipLink />
      <Sidebar label="Docs">
        <SidebarHeader>
          <Link href="/" className="brand" aria-label="Neev, home">
            <NeevIcon size={28} />
            <NeevWordmark size={14} className="nv-sidebar__hide-on-rail" />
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
          <span className="docs-bar__name">
            <NeevWordmark size={14} />
          </span>
          <DocsSearch />
          <Button href={REPO} variant="ghost" size="sm">
            GitHub
          </Button>
        </header>
        <main id="content" tabIndex={-1} className="docs-main">
          {children}
        </main>
      </SidebarInset>
      <Toaster />
    </SidebarLayout>
  );
}
