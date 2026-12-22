// Builds the package into dist/:
//   dist/*.js and *.d.ts   from src/ with tsc (one file per module, so "use client" is kept)
//   dist/tokens.css        the tokens alone, from scripts/tokens.mjs
//   dist/tokens.json       the same values, for JavaScript (charts from other libraries, emails…)
//   dist/styles.css        fonts, tokens and every component's styles, inside @layer neev
//   dist/fonts/            Geist, Geist Mono and Anek (SIL Open Font License)
// With --check it builds into a temporary folder and fails if dist/ is out of date. dist/ is committed
// because people install Neev straight from GitHub, where nothing gets built.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { dark, light, shared } from "./tokens.mjs";
import { palette, WHEEL } from "./palette.mjs";

const check = process.argv.includes("--check");
const out = check ? mkdtempSync(path.join(tmpdir(), "neev-")) : "dist";
if (!check) rmSync(out, { recursive: true, force: true });

execFileSync("node", ["node_modules/typescript/bin/tsc", "-p", "tsconfig.build.json", "--outDir", out], { stdio: "inherit" });

const vars = (o, indent = "    ") => Object.entries(o).map(([k, v]) => `${indent}--nv-${k}: ${v};`).join("\n");
const paletteVars = Object.entries(palette)
  .map(([name, shades]) => Object.entries(shades).map(([k, v]) => `    --nv-${name}-${k}: ${v};`).join("\n"))
  .join("\n");
const tokens = `/* Neev tokens. Generated from scripts/tokens.mjs and scripts/palette.mjs. Do not edit by hand. */
@layer neev {
  /* The full palette, A to Z, 25 (lightest) to 975 (darkest). The same in both themes: for
     meaning (text, surfaces, status), use the tokens below, which change with the theme. */
  :root {
${paletteVars}
  }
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
      --nv-card-line: var(--nv-control-line);
    }
  }
}
`;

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
/* Anek, for headings and numbers, in three files. A browser only fetches the ones a page needs:
   Hindi text is what brings in the Devanagari file. */
${[
  ["Anek-Latin", "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"],
  ["Anek-LatinExt", "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF"],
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
const order = ["base.css", ...readdirSync(cssDir).filter((f) => f.endsWith(".css") && f !== "base.css").sort()];
const components = order.map((f) => `/* ${f} */\n${readFileSync(path.join(cssDir, f), "utf8").trim()}\n`).join("\n");
const styles = `/* Neev ${JSON.parse(readFileSync("package.json", "utf8")).version}, MIT licence. https://github.com/amanthakur/Neev
   Everything is in the "neev" cascade layer, so your own CSS wins without !important. */
${fonts}
${tokens}
@layer neev {
${components}
}

/* Outside the layer on purpose: an app's global a { color } or a { text-decoration } rule must not
   repaint links that Neev draws as buttons or menu items. Each state sets the two variables. */
a.nv-button,
a.nv-sidebar__item {
  color: var(--nv-link-ink);
  text-decoration: var(--nv-link-deco, none);
}
`;

writeFileSync(path.join(out, "tokens.css"), tokens);
writeFileSync(path.join(out, "tokens.json"), JSON.stringify({ light, dark, shared, palette, wheel: WHEEL }, null, 2) + "\n");
writeFileSync(path.join(out, "styles.css"), styles);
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
