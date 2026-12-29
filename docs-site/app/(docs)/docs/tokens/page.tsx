import type { Metadata } from "next";
import tokens from "@amanthakur/neev/tokens.json";
import { CodeBlock } from "@/components/code-block";
import { PageHeader, Section } from "@/components/prose";

export const metadata: Metadata = { title: "Tokens" };

const { light, dark, shared } = tokens as Record<"light" | "dark" | "shared", Record<string, string>>;

const lin = (c: number) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const lum = (hex: string) => {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return `${((x + 0.05) / (y + 0.05)).toFixed(2)}:1`;
};

const GROUPS: { title: string; note: string; tokens: [string, string, string?][] }[] = [
  {
    title: "Surfaces and text",
    note: "Contrast is against the page or the named fill, light then dark.",
    tokens: [
      ["bg", "The page."],
      ["surface", "Cards, panels, menus. One step up from the page."],
      ["surface-2", "Quiet fills: tracks, table headers, skeletons."],
      ["ink", "Text and icons.", "bg"],
      ["ink-2", "Secondary text: descriptions, help, table headers.", "bg"],
      ["ink-3", "Tertiary text: placeholders, times, captions, meta.", "bg"],
      ["line", "Lines between rows and around flat cards."],
      ["line-strong", "Edges of secondary buttons."],
      ["field-line", "The edge of a secondary button under the pointer."],
      ["control-line", "Edges that need 3:1: text fields, checkboxes, switches.", "bg"],
      ["side-bg", "The sidebar."],
    ],
  },
  {
    title: "Action and state",
    note: "Purple only marks the thing to follow: the main line, the current step, a checked box, focus.",
    tokens: [
      ["accent", "Links, checked controls, focus rings, selection.", "bg"],
      ["accent-soft", "Behind accent text. Mixed from the accent and the surface.", "accent"],
      ["fill", "Primary buttons and tooltips.", "fill-ink"],
      ["danger", "Errors and destructive actions.", "danger-soft"],
      ["success", "Paid, done, a good change.", "success-soft"],
      ["warning", "Pending, needs a look.", "warning-soft"],
      ["info", "Tips, updates, in progress.", "info-soft"],
      ["success-ink", "Text on a filled success tone.", "success"],
      ["warning-ink", "Text on a filled warning tone.", "warning"],
      ["info-ink", "Text on a filled information tone.", "info"],
      ["rating", "Filled stars. 3:1 against the page, like any graphic.", "bg"],
    ],
  },
  {
    title: "Elevation surfaces",
    note: "Each surface has hover and pressed states. Text on every surface passes 4.5:1, checked by the tests.",
    tokens: [
      ["surface-sunken", "Wells below the page."],
      ["surface-raised", "Cards people can move or open."],
      ["surface-overlay", "Menus, popups, dialogs, drawers."],
      ["overlay-hover", "Hovered item on an overlay."],
      ["raised-hover", "Hovered raised card."],
    ],
  },
  {
    title: "Charts",
    note: "For data only. Each has at least 3:1 against cards.",
    tokens: [1, 2, 3, 4, 5].map((n) => [`chart-${n}`, n === 1 ? "Series 1. Always the accent." : `Series ${n}.`, "surface"] as [string, string, string]),
  },
];

const USE = `.my-panel {
  background: var(--nv-surface);
  color: var(--nv-ink);
  border-radius: var(--nv-radius-lg);
  box-shadow: var(--nv-e1);
  padding: var(--nv-space-l);
}`;

export default function Tokens() {
  return (
    <article>
      <PageHeader
        title="Tokens"
        lede="Every value Neev uses is a CSS variable. Change one in your own CSS and every component follows, in both themes."
      />
      <CodeBlock lang="css" code={USE} title="Using tokens in your own CSS" />

      {GROUPS.map((g) => (
        <Section key={g.title} title={g.title} id={g.title.toLowerCase().replace(/\W+/g, "-")}>
          <p>{g.note}</p>
          <ul className="swatches" style={{ listStyle: "none", padding: 0 }}>
            {g.tokens.map(([name, use, against]) => (
              <li key={name} className="swatch">
                <div className="swatch__chips" aria-hidden="true">
                  <span style={{ background: light[name] }} />
                  <span style={{ background: dark[name] }} />
                </div>
                <div className="swatch__text">
                  <code>--nv-{name}</code>
                  <p>{use}</p>
                  <p className="mono">
                    {light[name]} / {dark[name]}
                    {against && `, ${ratio(light[name], light[against])} / ${ratio(dark[name], dark[against])}`}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      ))}

      <Section title="Shape, space and motion" id="other">
        <p>The same in both themes.</p>
        <div className="props__scroll">
          <table className="token-table">
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">Value</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries({ ...shared, "focus-ring": light["focus-ring"], "shadow-raised": light["shadow-raised"], "shadow-overlay": light["shadow-overlay"] }).map(([k, v]) => (
                <tr key={k}>
                  <th scope="row"><code>--nv-{k}</code></th>
                  <td><code>{v}</code></td>
                </tr>
              ))}
              {["e1", "e2", "e3", "e4"].map((k) => (
                <tr key={k}>
                  <th scope="row"><code>--nv-{k}</code></th>
                  <td>
                    <span className="elevation" style={{ boxShadow: `var(--nv-${k})` }}>
                      {{ e1: "Rest: on the page", e2: "Raised: selected or pressable", e3: "Lifted: hover and focus", e4: "Floating: menus and dialogs" }[k]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </article>
  );
}
