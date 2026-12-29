"use client";

// The full Neev palette, A to Z. One row per family, one swatch per shade. Click a swatch to copy it
// and see its details; arrow keys move around the grid. Values come from neev/tokens.json.
import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import tokens from "@amanthakur/neev/tokens.json";
import { SearchField, SegmentedControl, toast } from "@amanthakur/neev";

const palette = tokens.palette as Record<string, Record<string, string>>;
const wheel = tokens.wheel as Record<"primary" | "secondary" | "tertiary", Record<string, string>>;
const FAMILIES = Object.keys(palette);
const ALL_SHADES = Object.keys(palette[FAMILIES[0]]);
const CORE_SHADES = ALL_SHADES.filter((s) => +s % 100 === 0 || s === "50" || s === "950");
// Families in wheel order, with the wheel name each one plays.
const WHEEL_ROWS = (["primary", "secondary", "tertiary"] as const).map((g) => ({
  group: g,
  rows: Object.entries(wheel[g]).map(([part, family]) => ({ part, family })),
}));
// Around the wheel: red, red-orange, orange, yellow-orange, yellow, yellow-green, green, blue-green,
// blue, blue-violet, violet, red-violet.
const AROUND = ["red", "red-orange", "orange", "yellow-orange", "yellow", "yellow-green", "green", "blue-green", "blue", "blue-violet", "violet", "red-violet"];
const familyOf = (part: string) => wheel.primary[part] ?? wheel.secondary[part] ?? wheel.tertiary[part];
const groupOf = (part: string) => (part in wheel.primary ? "primary" : part in wheel.secondary ? "secondary" : "tertiary");
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

// ---- colour maths: contrast (WCAG 2) and OKLCH, for the readouts ----
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const rgb = (hex: string) => [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
const lum = (hex: string) => {
  const [r, g, b] = rgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
function oklch(hex: string) {
  const [r, g, b] = rgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363137081 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, B);
  const H = C < 1e-4 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
  return `oklch(${(L * 100).toFixed(1)}% ${C.toFixed(3)} ${H.toFixed(1)})`;
}

const WHITE = "#ffffff";
const BLACK = "#000000";
const title = (f: string) => f[0].toUpperCase() + f.slice(1);

// Which of Neev's light-theme tokens use each palette colour.
const USES: Record<string, string[]> = {};
for (const [k, v] of Object.entries({ ...tokens.shared, ...tokens.light } as Record<string, string>)) {
  if (/^#[0-9a-f]{6}$/i.test(v)) (USES[v.toLowerCase()] ??= []).push(`--nv-${k}`);
}

type Format = "var" | "hex" | "oklch";
const value = (f: string, s: string, fmt: Format) => (fmt === "var" ? `var(--nv-${f}-${s})` : fmt === "hex" ? palette[f][s] : oklch(palette[f][s]));

export function PaletteExplorer() {
  const [query, setQuery] = useState("");
  const [format, setFormat] = useState<Format>("var");
  const [view, setView] = useState<"az" | "wheel">("az");
  const [dense, setDense] = useState<"11" | "21">("11");
  const SHADES = dense === "21" ? ALL_SHADES : CORE_SHADES;
  const [picked, setPicked] = useState<[string, string]>(["purple", "700"]);
  const [focus, setFocus] = useState<[number, number]>([FAMILIES.indexOf("purple"), SHADES.indexOf("700")]);
  const grid = useRef<HTMLTableElement>(null);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    // "grey" finds gray too.
    return q ? FAMILIES.filter((f) => f.includes(q) || (q.startsWith("grey") && f === "gray") || Object.values(palette[f]).includes(q.startsWith("#") ? q : `#${q}`)) : FAMILIES;
  }, [query]);
  // The rows to draw: one list for A to Z, or three groups for the wheel.
  const groups: { title?: string; rows: { family: string; label: string }[] }[] =
    view === "az"
      ? [{ rows: shown.map((f) => ({ family: f, label: title(f) })) }]
      : WHEEL_ROWS.map(({ group, rows }) => ({
          title: `${title(group)} colours`,
          rows: rows
            .filter(({ family }) => shown.includes(family))
            .map(({ part, family }) => ({ family, label: part === family ? title(family) : `${title(part.replace("-", "‑"))}` })),
        })).filter((g) => g.rows.length);
  const flat = groups.flatMap((g) => g.rows);
  const byLetter = new Map<string, string>();
  for (const f of shown) if (!byLetter.has(f[0].toUpperCase())) byLetter.set(f[0].toUpperCase(), f);

  const copy = async (f: string, s: string) => {
    setPicked([f, s]);
    const v = value(f, s, format);
    try {
      await navigator.clipboard.writeText(v);
      toast.success(`Copied ${v}`);
    } catch {
      toast(`Copy this: ${v}`);
    }
  };

  // One tab stop for the whole grid; arrow keys, Home and End move between swatches.
  const move = (e: KeyboardEvent, r: number, c: number) => {
    const rows = flat.length;
    const next: Record<string, [number, number]> = {
      ArrowRight: [r, Math.min(c + 1, SHADES.length - 1)],
      ArrowLeft: [r, Math.max(c - 1, 0)],
      ArrowDown: [Math.min(r + 1, rows - 1), c],
      ArrowUp: [Math.max(r - 1, 0), c],
      Home: [r, 0],
      End: [r, SHADES.length - 1],
    };
    const n = next[e.key];
    if (!n) return;
    e.preventDefault();
    setFocus(n);
    grid.current?.querySelector<HTMLButtonElement>(`[data-cell="${n[0]}-${n[1]}"]`)?.focus();
  };
  const activeRow = Math.min(focus[0], Math.max(flat.length - 1, 0));
  const activeCol = Math.min(focus[1], SHADES.length - 1);

  const [pf, ps] = picked;
  const hex = palette[pf][ps];
  const onWhite = contrast(hex, WHITE);
  const onBlack = contrast(hex, BLACK);
  const uses = USES[hex.toLowerCase()] ?? [];

  return (
    <div className="pal">
      <div className="pal__bar">
        <SearchField label="Find a colour" placeholder="Find a colour, like green" value={query} onChange={setQuery} size="sm" />
        <div className="pal__switches">
        <SegmentedControl
          label="Order"
          size="sm"
          value={view}
          onValueChange={(v) => setView(v as "az" | "wheel")}
          options={[
            { value: "az", label: "A to Z" },
            { value: "wheel", label: "Colour wheel" },
          ]}
        />
        <SegmentedControl
          label="Shades"
          size="sm"
          value={dense}
          onValueChange={(v) => setDense(v as "11" | "21")}
          options={[
            { value: "11", label: "11 shades" },
            { value: "21", label: "All 21" },
          ]}
        />
        <SegmentedControl
          label="Copy as"
          size="sm"
          value={format}
          onValueChange={(v) => setFormat(v as Format)}
          options={[
            { value: "var", label: "Variable" },
            { value: "hex", label: "Hex" },
            { value: "oklch", label: "OKLCH" },
          ]}
        />
        </div>
      </div>

      {view === "wheel" && <Wheel onPick={(f) => document.getElementById(`pal-${f}`)?.scrollIntoView({ block: "center" })} />}
      {view === "az" && (
      <nav className="pal__az" aria-label="Colours A to Z">
        {LETTERS.map((l) => {
          const f = byLetter.get(l);
          return f ? (
            <a key={l} href={`#pal-${f}`} title={title(f)}>
              {l}
            </a>
          ) : (
            <span key={l} aria-hidden="true">
              {l}
            </span>
          );
        })}
      </nav>
      )}

      <div className="pal__scroll">
        <table className="pal__grid" ref={grid} data-dense={dense === "21" || undefined}>
          <caption className="nv-sr-only">
            Neev palette{view === "wheel" ? " by the colour wheel" : ""}: {flat.length} colour families, {SHADES.length} shades each. Use the arrow keys to move, and Enter to copy.
          </caption>
          <thead>
            <tr>
              <th scope="col">
                <span className="nv-sr-only">Colour</span>
              </th>
              {SHADES.map((s) => (
                <th key={s} scope="col">
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((g, gi) => {
            const offset = groups.slice(0, gi).reduce((n, x) => n + x.rows.length, 0);
            return (
              <tbody key={g.title ?? "all"}>
                {g.title && (
                  <tr className="pal__group">
                    <th scope="colgroup" colSpan={SHADES.length + 1}>
                      {g.title}
                    </th>
                  </tr>
                )}
                {g.rows.map(({ family: f, label }, i) => {
                  const r = offset + i;
                  return (
                    <tr key={f} id={`pal-${f}`}>
                      <th scope="row">
                        {label}
                        {label !== title(f) && <span className="pal__fam">{title(f)}</span>}
                      </th>
                      {SHADES.map((sh, c) => {
                        const h = palette[f][sh];
                        const ink = contrast(h, WHITE) >= contrast(h, BLACK) ? WHITE : BLACK;
                        const used = USES[h.toLowerCase()];
                        const isPicked = f === pf && sh === ps;
                        return (
                          <td key={sh}>
                            <button
                              type="button"
                              className="pal__swatch"
                              data-cell={`${r}-${c}`}
                              tabIndex={r === activeRow && c === activeCol ? 0 : -1}
                              style={{ background: h, color: ink }}
                              title={`${title(f)} ${sh}, ${h}`}
                              aria-label={`${title(f)} ${sh}, ${h}${used ? ", used by Neev" : ""}`}
                              aria-pressed={isPicked}
                              onFocus={() => setFocus([r, c])}
                              onKeyDown={(e) => move(e, r, c)}
                              onClick={() => copy(f, sh)}
                            >
                              <span className="pal__hex" aria-hidden="true">
                                {h.slice(1)}
                              </span>
                              {used && <span className="pal__used" aria-hidden="true" />}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            );
          })}
        </table>
        {!flat.length && <p className="pal__empty">No colour is called “{query}”. Try red, blue or grey.</p>}
      </div>

      <div className="pal__detail" aria-live="polite">
        <div className="pal__big" style={{ background: hex }} aria-hidden="true" />
        <div className="pal__facts">
          <h3>
            {title(pf)} {ps}
          </h3>
          <dl>
            <dt>Variable</dt>
            <dd>
              <code>var(--nv-{pf}-{ps})</code>
            </dd>
            <dt>Hex</dt>
            <dd>
              <code>{hex}</code>
            </dd>
            <dt>OKLCH</dt>
            <dd>
              <code>{oklch(hex)}</code>
            </dd>
            <dt>White text</dt>
            <dd>
              {onWhite.toFixed(2)}:1 <Verdict ratio={onWhite} />
            </dd>
            <dt>Black text</dt>
            <dd>
              {onBlack.toFixed(2)}:1 <Verdict ratio={onBlack} />
            </dd>
            <dt>Used by Neev</dt>
            <dd>{uses.length ? uses.map((u) => <code key={u}>{u}</code>) : "Not yet. It's free for your own use."}</dd>
          </dl>
        </div>
      </div>
    </div>
  );
}

function Verdict({ ratio }: { ratio: number }) {
  const [label, tone] = ratio >= 7 ? ["AAA, any text", "good"] : ratio >= 4.5 ? ["AA, any text", "good"] : ratio >= 3 ? ["Large text and icons only", "ok"] : ["Not for text", "bad"];
  return (
    <span className="pal__verdict" data-tone={tone}>
      {label}
    </span>
  );
}

/** The twelve-part colour wheel. Primaries sit on the outer edge, secondaries a step in, tertiaries
 *  innermost, so the three groups read at a glance. Each part jumps to its row. */
function Wheel({ onPick }: { onPick: (family: string) => void }) {
  const R = { primary: [92, 62], secondary: [86, 62], tertiary: [80, 62] } as const;
  const arc = (i: number, ro: number, ri: number) => {
    const a0 = ((i - 0.5) / 12) * 2 * Math.PI - Math.PI / 2;
    const a1 = ((i + 0.5) / 12) * 2 * Math.PI - Math.PI / 2;
    const p = (r: number, a: number) => `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`;
    return `M${p(ro, a0)} A${ro} ${ro} 0 0 1 ${p(ro, a1)} L${p(ri, a1)} A${ri} ${ri} 0 0 0 ${p(ri, a0)} Z`;
  };
  return (
    <div className="pal__wheel">
      <svg viewBox="0 0 200 200" width="200" height="200" role="group" aria-label="Colour wheel">
        {AROUND.map((part, i) => {
          const g = groupOf(part);
          const f = familyOf(part);
          return (
            <a key={part} href={`#pal-${f}`} onClick={(e) => (e.preventDefault(), onPick(f))} aria-label={`${title(part)}, ${g}: ${title(f)}`}>
              <path d={arc(i, R[g][0], R[g][1])} fill={palette[f]["450"]} stroke="var(--nv-bg)" strokeWidth="1.5" />
            </a>
          );
        })}
      </svg>
      <dl className="pal__legend">
        {(["primary", "secondary", "tertiary"] as const).map((g) => (
          <div key={g}>
            <dt>{title(g)}</dt>
            <dd>
              {Object.entries(wheel[g]).map(([part, f]) => (
                <span key={part}>
                  <i style={{ background: palette[f]["450"] }} aria-hidden="true" />
                  {title(part)}
                  {part !== f && <small> ({f})</small>}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
