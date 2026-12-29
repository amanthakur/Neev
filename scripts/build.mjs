// Builds the package into dist/:
//   dist/*.js and *.d.ts   from src/ with tsc (one file per module, so "use client" is kept)
//   dist/tokens.css        the tokens alone, from scripts/tokens.mjs
//   dist/tokens.json       the same values, for JavaScript (charts from other libraries, emails…)
//   dist/styles.css        fonts, tokens and every component's styles, inside @layer neev
//   dist/core.css, charts.css, ai.css   the same in three parts, for apps that don't use everything
//   dist/fonts/            Geist, Geist Mono and Anek (SIL Open Font License)
// With --check it builds into a temporary folder and fails if dist/ is out of date. dist/ is committed
// because people install Neev straight from GitHub, where nothing gets built.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import postcss from "postcss";
import { dark, light, shared } from "./tokens.mjs";
import { palette, WHEEL } from "./palette.mjs";
import { resolve } from "./color.mjs";

const check = process.argv.includes("--check");

// Every text the components say by themselves, found in the code. The type makes useLabels accept only these, and
// labels.json gives translators the list.
const sources = ["src/components", "src/ai", "src/lib"].flatMap((d) => readdirSync(d).filter((f) => /\.tsx?$/.test(f)).map((f) => path.join(d, f))).filter((f) => !/lib.label(s|-texts)\./.test(f));
const texts = new Set();
for (const f of sources) for (const m of readFileSync(f, "utf8").matchAll(/(?:\b(?:tr|label|labelOf)\(|<LabelWords text=)("(?:[^"\\]|\\.)*")/g)) texts.add(JSON.parse(m[1]));
const labels = [...texts].sort((a, b) => (a.toLowerCase() < b.toLowerCase() ? -1 : 1));
const labelTexts = `// Made by scripts/build.mjs from the components. Don't edit.\nexport type LabelText =\n${labels.map((t) => `  | ${JSON.stringify(t)}`).join("\n")};\n`;
if (readFileSync("src/lib/label-texts.ts", "utf8") !== labelTexts) {
  if (check) {
    console.error("src/lib/label-texts.ts is out of date. Run: pnpm build");
    process.exit(1);
  }
  writeFileSync("src/lib/label-texts.ts", labelTexts);
}

const out = check ? mkdtempSync(path.join(tmpdir(), "neev-")) : "dist";
if (!check) rmSync(out, { recursive: true, force: true });

execFileSync("node", ["node_modules/typescript/bin/tsc", "-p", "tsconfig.build.json", "--outDir", out], { stdio: "inherit" });

const vars = (o, indent = "    ") => Object.entries(o).map(([k, v]) => `${indent}--nv-${k}: ${v};`).join("\n");
/** For JavaScript: colours made of other colours as plain hex, because nothing there can work them out. */
const plain = (theme) => Object.fromEntries(Object.entries(theme).map(([k, v]) => [k, /^(var|color-mix)\(/.test(v) ? resolve(v, theme) : v]));
const paletteVars = Object.entries(palette)
  .map(([name, shades]) => Object.entries(shades).map(([k, v]) => `    --nv-${name}-${k}: ${v};`).join("\n"))
  .join("\n");
const tokensWith = (withPalette) => `/* Neev tokens. Generated from scripts/tokens.mjs and scripts/palette.mjs. Do not edit by hand. */
@layer neev {${withPalette ? `
  /* The full palette, A to Z, 25 (lightest) to 975 (darkest). The same in both themes: for
     meaning (text, surfaces, status), use the tokens below, which change with the theme. */
  :root {
${paletteVars}
  }` : ""}
  :root,
  .light,
  [data-theme="light"] {
    color-scheme: light;
${vars(shared)}
${vars(light)}
  }
  .dark,
  [data-theme="dark"] {
    color-scheme: dark;
${vars(dark)}
  }
  /* Follow the device until someone picks a theme. */
  @media (prefers-color-scheme: dark) {
    :root:not(.light):not([data-theme="light"]) {
      color-scheme: dark;
${vars(dark, "      ")}
    }
  }
  @media (pointer: coarse) {
    :root {
      --nv-control-h-xs: 2.75rem;
      --nv-control-h-sm: 2.75rem;
      --nv-control-h: 2.75rem;
      --nv-control-h-lg: 2.75rem;
    }
  }
  /* More contrast on request: secondary text becomes full ink, hairlines become control lines. */
  @media (prefers-contrast: more) {
    :root,
    .light,
    .dark,
    [data-theme] {
      --nv-ink-2: var(--nv-ink);
      --nv-line: var(--nv-control-line);
      --nv-field-line: var(--nv-control-line);
      --nv-card-line: var(--nv-control-line);
    }
  }
}
`;

const tokens = tokensWith(true);

const fonts = `@font-face {
  font-family: "Geist";
  src: url("./fonts/Geist-Variable.woff2") format("woff2");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Geist Mono";
  src: url("./fonts/GeistMono-Variable.woff2") format("woff2");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
/* Anek, for Hindi and Marathi. A browser fetches it only for pages with Devanagari text. */
${[
  ["Anek-Devanagari", "U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF"],
]
  .map(
    ([file, range]) => `@font-face {
  font-family: "Anek";
  src: url("./fonts/${file}.woff2") format("woff2");
  font-weight: 100 800;
  font-style: normal;
  font-display: swap;
  unicode-range: ${range};
}`,
  )
  .join("\n")}
`;

const cssDir = "src/styles";
const all = readdirSync(cssDir).filter((f) => f.endsWith(".css") && f !== "base.css").sort();
// Motion, touch and high contrast come last, because they adjust all the others.
const last = all.filter((f) => f.startsWith("z-"));
const charts = ["chart.css", "charts-3.css"];
const ai = ["agent", "ai", "answers", "ask", "chat", "crew", "home-cards", "markets", "voice", "work", "workspace"].map((f) => `${f}.css`);
for (const f of [...charts, ...ai]) if (!all.includes(f)) throw new Error(`scripts/build.mjs names ${f}, which isn't in ${cssDir}`);
const core = ["base.css", ...all.filter((f) => !last.includes(f) && !charts.includes(f) && !ai.includes(f))];
const read = (files) => files.map((f) => `/* ${f} */\n${readFileSync(path.join(cssDir, f), "utf8").trim()}\n`).join("\n");

/** The rules of the last files that touch a class styled in this group. The rest is in core.css. */
function lastFor(files) {
  const css = read(files);
  const own = new Set([...css.matchAll(/\.(nv-[\w-]+)/g)].map((m) => m[1]).filter((c) => !read(core).includes(`.${c}`)));
  const root = postcss.parse(read(last));
  root.walkAtRules(/keyframes$/, (r) => void r.remove());
  root.walkRules((r) => void ([...r.selector.matchAll(/\.(nv-[\w-]+)/g)].some((m) => own.has(m[1])) || r.remove()));
  root.walkComments((c) => void c.remove());
  root.walkAtRules((r) => void (r.nodes?.length || r.remove()));
  return root.toString().trim();
}

const { version } = JSON.parse(readFileSync("package.json", "utf8"));
const banner = `/* Neev ${version}, MIT licence. https://github.com/amanthakur/Neev
   Everything is in the "neev" cascade layer, so your own CSS wins without !important. */`;
// Outside the layer on purpose: an app's global a { color } or a { text-decoration } rule must not
// repaint links that Neev draws as buttons or menu items. Each state sets the two variables.
const links = `/* Outside the layer, so an app's own rules for links don't repaint buttons and menu items. */
a.nv-button,
a.nv-sidebar__item {
  color: var(--nv-link-ink);
  text-decoration: var(--nv-link-deco, none);
}
`;
const sheet = (head, body, foot = "") => `${banner}\n${head}@layer neev {\n${body}\n}\n${foot && `\n${foot}`}`;

writeFileSync(path.join(out, "tokens.css"), tokens);
writeFileSync(path.join(out, "tokens.json"), JSON.stringify({ light: plain(light), dark: plain(dark), shared, palette, wheel: WHEEL }, null, 2) + "\n");
writeFileSync(path.join(out, "styles.css"), sheet(`${fonts}\n${tokens}\n`, `${read(core)}\n${read(charts)}\n${read(ai)}\n${read(last)}`, links));
// The same rules in the same order, in three files: core first, then the groups an app uses. They are for small
// downloads, so they leave out comments and the palette, which no component needs.
const small = (css) => {
  const root = postcss.parse(css);
  root.walkComments((c) => void (c.prev() || c.parent.type !== "root" ? c.remove() : 0));
  return root.toString().replace(/\n\s*\n/g, "\n");
};
writeFileSync(path.join(out, "core.css"), small(sheet(`${fonts}\n${tokensWith(false)}\n`, `${read(core)}\n${read(last)}`, links)));
writeFileSync(path.join(out, "charts.css"), small(sheet("", `${read(charts)}\n${lastFor(charts)}`)));
writeFileSync(path.join(out, "ai.css"), small(sheet("", `${read(ai)}\n${lastFor(ai)}`)));
writeFileSync(path.join(out, "labels.json"), JSON.stringify(Object.fromEntries(labels.map((t) => [t, t])), null, 2) + "\n");
cpSync("src/fonts", path.join(out, "fonts"), { recursive: true });

if (check) {
  const list = (dir) => readdirSync(dir, { recursive: true }).filter((f) => statSync(path.join(dir, f)).isFile()).map(String).sort();
  const want = list(out);
  const have = existsSync("dist") ? list("dist") : [];
  const stale = [...new Set([...want, ...have])].filter(
    (f) => !want.includes(f) || !have.includes(f) || !readFileSync(path.join(out, f)).equals(readFileSync(path.join("dist", f))),
  );
  rmSync(out, { recursive: true, force: true });
  if (stale.length) {
    console.error(`dist/ is out of date (${stale.slice(0, 5).join(", ")}${stale.length > 5 ? ", …" : ""}). Run: pnpm build`);
    process.exit(1);
  }
  console.log("dist/ is up to date.");
} else {
  console.log("Built dist/.");
}
