// Opens every page of the built docs in a real browser and checks it with axe, colour contrast included: in light, in
// dark, and at 320px. It also fails on script errors and on pages that scroll sideways, and it opens the menus,
// dialogs and popups in each preview to check what is inside.
//   pnpm --filter neev-docs build && pnpm test:browser            every page
//   pnpm test:browser dialog tabs                                  only pages with these words in the address
//   pnpm test:browser --mode=dark                                  only light, dark or 320px
// Set CHROME=/path/to/chrome to use a browser that is already installed.
/* global window, document */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readdirSync, readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = path.resolve("docs-site/out");
const BASE = process.env.BASE_PATH ?? "";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".mp4": "video/mp4", ".txt": "text/plain" };
const server = createServer(async (req, res) => {
  const at = decodeURIComponent(new URL(req.url, "http://x").pathname).slice(BASE.length);
  const file = path.join(ROOT, at.endsWith("/") ? `${at}index.html` : at);
  try {
    if (!file.startsWith(ROOT)) throw new Error("outside");
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}${BASE}`;

const args = process.argv.slice(2);
const only = args.find((a) => a.startsWith("--mode="))?.slice(7);
const words = args.filter((a) => !a.startsWith("--"));
const pages = readdirSync(ROOT, { recursive: true })
  .map(String)
  .filter((f) => path.basename(f) === "index.html")
  .map((f) => `/${path.dirname(f)}/`.replace("/./", "/"))
  .filter((p) => !words.length || words.some((w) => p.includes(w)))
  .sort();
const MODES = [
  { name: "light", viewport: { width: 1280, height: 900 }, colorScheme: "light", open: true },
  { name: "dark", viewport: { width: 1280, height: 900 }, colorScheme: "dark" },
  { name: "320px", viewport: { width: 320, height: 700 }, colorScheme: "light" },
].filter((m) => !only || m.name === only);
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const problems = [];
const jobs = MODES.flatMap((mode) => pages.map((page) => ({ mode, page })));

const check = (tab) =>
  tab.evaluate(async () => {
    const { violations } = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"], resultTypes: ["violations"] });
    return violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => `${n.target.join(" ")} (${(n.any[0]?.message ?? n.all[0]?.message ?? v.help).slice(0, 140)})`).join("; ")}`);
  });

const browser = await chromium.launch({ executablePath: process.env.CHROME });
async function worker() {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const { mode, page } = job;
    const context = await browser.newContext({ viewport: mode.viewport, colorScheme: mode.colorScheme, reducedMotion: "reduce" });
    const tab = await context.newPage();
    const say = (what) => {
      const line = `${mode.name} ${page} ${what}`;
      if (!problems.includes(line)) console.log(line);
      problems.push(line);
    };
    tab.on("pageerror", (e) => say(`script error: ${e.message.slice(0, 200)}`));
    let closed = false;
    const late = setTimeout(() => {
      closed = true;
      void context.close();
    }, 60_000);
    try {
      await tab.goto(origin + page, { waitUntil: "load" });
      await tab.waitForTimeout(350);
      await tab.evaluate(axe);
      for (const v of await check(tab)) say(v);
      const extra = await tab.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (extra > 0) say(`scrolls sideways by ${extra}px`);
      const openers = mode.open ? await tab.locator('.preview :is([aria-haspopup]:not([aria-haspopup="false"]), button[aria-expanded="false"]):visible').count() : 0;
      for (let i = 0; i < Math.min(openers, 3); i++) {
        const opener = tab.locator('.preview :is([aria-haspopup]:not([aria-haspopup="false"]), button[aria-expanded="false"]):visible').nth(i);
        if (!(await opener.isEnabled().catch(() => false))) continue;
        await opener.click({ timeout: 2000 }).catch(() => {});
        await tab.waitForTimeout(250);
        for (const v of await check(tab)) say(`opened: ${v}`);
        await tab.keyboard.press("Escape");
        await tab.waitForTimeout(100);
      }
    } catch (e) {
      if (closed) say("took longer than a minute");
      else say(`couldn't be checked: ${e.message.split("\n")[0]}`);
    }
    clearTimeout(late);
    if (!closed) await context.close();
  }
}
const total = jobs.length;
await Promise.all(Array.from({ length: Math.max(2, availableParallelism()) }, worker));
await browser.close();
server.close();
const unique = [...new Set(problems)];
console.log(`${pages.length} pages, ${total} checks, ${unique.length} problems.`);
process.exit(unique.length ? 1 : 0);
