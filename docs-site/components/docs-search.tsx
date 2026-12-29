"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button, CommandMenu, KeybindingHint, type CommandGroup, type CommandItem } from "@amanthakur/neev";

type Entry = { href: string; label: string; group: string; text?: string; words?: string };

/** Lower is better. A name that starts with the words beats one that only mentions them. */
function rank(e: Entry, q: string) {
  const name = e.label.toLowerCase();
  if (name === q) return 0;
  if (name.startsWith(q)) return 1;
  if (name.includes(q) || (e.words ?? "").toLowerCase().includes(q.replaceAll(" ", ""))) return 2;
  return `${e.group} ${e.text ?? ""}`.toLowerCase().includes(q) ? 3 : 9;
}

/** Search over every page of the docs, with Neev's own command menu. */
export function DocsSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<Entry[] | null>(null);
  const router = useRouter();
  // That page shows a command menu of its own, with the same shortcut.
  const taken = usePathname().includes("/docs/command-menu");
  const change = (next: boolean) => {
    setOpen(next);
    setQuery("");
  };
  // The list of pages is fetched the first time somebody searches.
  useEffect(() => {
    if (open && !index) void import("@/lib/search-index.json").then((m) => setIndex(m.default as Entry[]));
  }, [open, index]);
  const groups = useMemo<CommandGroup[]>(() => {
    const item = (e: Entry): CommandItem => ({ id: e.href, label: e.label, description: e.text ?? e.group, onSelect: () => router.push(e.href) });
    const q = query.trim().toLowerCase();
    const all = index ?? [];
    if (q) {
      const found = all.map((e) => ({ e, r: rank(e, q) })).filter((x) => x.r < 9);
      return [{ items: found.sort((a, b) => a.r - b.r).slice(0, 30).map((x) => item(x.e)) }];
    }
    return [...new Set(all.map((e) => e.group))].map((title) => ({ title, items: all.filter((e) => e.group === title).map(item) }));
  }, [index, query, router]);
  return (
    <>
      <Button size="sm" icon="search" className="docs-search" onClick={() => setOpen(true)} aria-keyshortcuts="Meta+K Control+K">
        Search
        <KeybindingHint keys="Mod+K" size="sm" className="docs-search__keys" />
      </Button>
      <CommandMenu
        groups={groups}
        open={open}
        onOpenChange={change}
        hotkey={taken ? false : "k"}
        onSearch={setQuery}
        label="Search the docs"
        placeholder="Search components and pages"
        empty={(q) => (!index ? "Getting the list of pages" : `No page matches “${q}”. Try a shorter word`)}
      />
    </>
  );
}
