"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Button, CloseButton, CopyButton, EmptyState, Icon, NeevCharacter, SearchField, Select, type IconSource } from "@amanthakur/neev";
import { iconGroups } from "@amanthakur/neev/icons";
import { KEYWORDS } from "./keywords";

const nameOf = (i: IconSource) => (typeof i === "string" ? i : i.name);
const camel = (s: string) => s.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
const codeFor = (i: IconSource) => (typeof i === "string" ? `<Icon name="${i}" />` : `import { ${camel(i.name)} } from "@amanthakur/neev/icons";\n<Icon name={${camel(i.name)}} />`);
const total = iconGroups.reduce((n, g) => n + g.icons.length, 0);

type Picked = { icon: IconSource; svg: string };

/** All the icons: search, pick one, then copy its code or take its SVG. */
export function IconBrowser() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const [picked, setPicked] = useState<Picked | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const from = useRef<HTMLElement | null>(null);

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().split(/[\s-]+/).filter(Boolean);
    return iconGroups
      .filter((g) => group === "all" || g.id === group)
      .map((g) => ({ ...g, icons: g.icons.filter((i) => words.every((w) => g.id === w || `${nameOf(i)} ${KEYWORDS[nameOf(i)] ?? ""}`.includes(w))) }))
      .filter((g) => g.icons.length);
  }, [query, group]);
  const count = shown.reduce((n, g) => n + g.icons.length, 0);

  const pick = (icon: IconSource, el: HTMLElement) => {
    from.current = el;
    const lines = el.querySelector("svg")?.innerHTML ?? "";
    // Keep the icon in sight: its scroll margin leaves room for the panel.
    requestAnimationFrame(() => el.scrollIntoView({ block: "nearest" }));
    setPicked({ icon, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${lines}</svg>` });
  };
  const close = () => {
    setPicked(null);
    from.current?.focus();
  };
  const save = () => {
    if (!picked) return;
    const url = URL.createObjectURL(new Blob([picked.svg], { type: "image/svg+xml" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${nameOf(picked.icon)}.svg` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="icons">
      <div className="icons__find">
        <SearchField label="Search icons" placeholder="Search icons, like money or delete" value={query} onChange={setQuery} shortcut="/" />
        <Select aria-label="Group" value={group} onChange={(e) => setGroup(e.target.value)}>
          <option value="all">All groups</option>
          {iconGroups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </Select>
      </div>
      <p className="icons__count" role="status">
        {count === total ? `${total} icons. Press one to get its code or its SVG.` : `${count} ${count === 1 ? "icon" : "icons"}`}
      </p>
      {shown.map((g) => (
        <IconList key={g.id} id={g.id} label={g.label} icons={g.icons} picked={picked?.icon} onPick={pick} onEnter={() => requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>(".icons__do button")?.focus())} />
      ))}
      {!count && (
        <EmptyState
          art={<NeevCharacter kind="pointed" size={72} />}
          title={`No icon for “${query}”`}
          description="Try a simpler word, or look in another group."
          action={
            <Button
              onClick={() => {
                setQuery("");
                setGroup("all");
              }}
            >
              Show all icons
            </Button>
          }
        />
      )}
      {picked && (
        <div ref={panel} className="icons__panel" role="region" aria-label={`${nameOf(picked.icon)} icon`} onKeyDown={(e) => e.key === "Escape" && close()}>
          <span className="icons__big">
            <Icon name={picked.icon} />
          </span>
          <div>
            <h3>{nameOf(picked.icon)}</h3>
            <div className="icons__sizes" aria-hidden="true">
              {[16, 20, 24].map((s) => (
                <Icon key={s} name={picked.icon} style={{ width: s, height: s }} />
              ))}
            </div>
          </div>
          <CloseButton onClick={close} className="icons__close" />
          <pre>{codeFor(picked.icon)}</pre>
          <div className="icons__do">
            <CopyButton key={`c-${nameOf(picked.icon)}`} value={codeFor(picked.icon)} label="Copy code" />
            <CopyButton key={`s-${nameOf(picked.icon)}`} value={picked.svg} label="Copy SVG" />
            <Button icon="download" onClick={save}>
              Download SVG
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** One group. Tab reaches it once; the arrow keys move between its icons. */
function IconList({ id, label, icons, picked, onPick, onEnter }: { id: string; label: string; icons: IconSource[]; picked?: IconSource; onPick: (icon: IconSource, el: HTMLElement) => void; onEnter: () => void }) {
  const [at, setAt] = useState(0);
  const current = Math.min(at, icons.length - 1);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const all = [...e.currentTarget.children] as HTMLElement[];
    const columns = Math.max(1, all.filter((el) => el.offsetTop === all[0].offsetTop).length);
    const to = { ArrowRight: current + 1, ArrowLeft: current - 1, ArrowDown: current + columns, ArrowUp: current - columns, Home: 0, End: all.length - 1 }[e.key];
    if (to !== undefined) {
      e.preventDefault();
      if (all[to]) {
        setAt(to);
        all[to].focus();
      }
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPick(icons[current], all[current]);
      onEnter();
    }
  };

  return (
    <div className="icons__group">
      <h3 id={`icons-${id}`}>{label}</h3>
      <div className="icons__grid" role="listbox" aria-labelledby={`icons-${id}`} onKeyDown={onKeyDown}>
        {icons.map((icon, i) => (
          <div
            key={nameOf(icon)}
            role="option"
            aria-selected={picked !== undefined && nameOf(picked) === nameOf(icon)}
            tabIndex={i === current ? 0 : -1}
            className="icons__one"
            onClick={(e) => {
              setAt(i);
              onPick(icon, e.currentTarget);
            }}
          >
            <Icon name={icon} />
            {nameOf(icon)}
          </div>
        ))}
      </div>
    </div>
  );
}
