"use client";

// The full Neev palette, A to Z. One row per family, one swatch per shade. Click a swatch to copy it
// and see its details; arrow keys move around the grid. Values come from neev/tokens.json.
import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import tokens from "neev/tokens.json";
import { SearchField, SegmentedControl, toast } from "neev";

const palette = tokens.palette as Record<string, Record<string, string>>;
const FAMILIES = Object.keys(palette);
const SHADES = Object.keys(palette[FAMILIES[0]]);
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
  const [picked, setPicked] = useState<[string, string]>(["purple", "700"]);
  const [focus, setFocus] = useState<[number, number]>([FAMILIES.indexOf("purple"), SHADES.indexOf("700")]);
  const grid = useRef<HTMLTableElement>(null);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    // "grey" finds gray too.
    return q ? FAMILIES.filter((f) => f.includes(q) || (q.startsWith("grey") && f === "gray") || palette[f][SHADES[0]] === q) : FAMILIES;
  }, [query]);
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
    const rows = shown.length;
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
  const activeRow = Math.min(focus[0], Math.max(shown.length - 1, 0));

  const [pf, ps] = picked;
  const hex = palette[pf][ps];
  const onWhite = contrast(hex, WHITE);
  const onBlack = contrast(hex, BLACK);
  const uses = USES[hex.toLowerCase()] ?? [];

  return (
    <div className="pal">
      <div className="pal__bar">
        <SearchField label="Find a colour" placeholder="Find a colour, like green" value={query} onChange={setQuery} size="sm" />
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

      <div className="pal__scroll">
        <table className="pal__grid" ref={grid}>
          <caption className="nv-sr-only">
            Neev palette: {shown.length} colour families, 11 shades each. Use the arrow keys to move, and Enter to copy.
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
          <tbody>
            {shown.map((f, r) => (
              <tr key={f} id={`pal-${f}`}>
                <th scope="row">{title(f)}</th>
                {SHADES.map((s, c) => {
                  const h = palette[f][s];
                  const ink = contrast(h, WHITE) >= contrast(h, BLACK) ? WHITE : BLACK;
                  const used = USES[h.toLowerCase()];
                  const isPicked = f === pf && s === ps;
                  return (
                    <td key={s}>
                      <button
                        type="button"
                        className="pal__swatch"
                        data-cell={`${r}-${c}`}
                        tabIndex={r === activeRow && c === focus[1] ? 0 : -1}
                        style={{ background: h, color: ink }}
                        aria-label={`${title(f)} ${s}, ${h}${used ? ", used by Neev" : ""}`}
                        aria-pressed={isPicked}
                        onFocus={() => setFocus([r, c])}
                        onKeyDown={(e) => move(e, r, c)}
                        onClick={() => copy(f, s)}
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
            ))}
          </tbody>
        </table>
        {!shown.length && <p className="pal__empty">No colour is called “{query}”. Try red, blue or grey.</p>}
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
