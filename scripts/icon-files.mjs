// Writes every icon as an SVG file and packs them into docs-site/public/icons/neev-icons.zip.
// Run it after `pnpm build` when an icon changes. It needs the `zip` command.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { iconGroups } from "../dist/icons/index.js";

const core = Object.fromEntries([...readFileSync("dist/lib/icons.js", "utf8").matchAll(/^\s+"?([\w-]+)"?: '(<.*>)',?$/gm)].map((m) => [m[1], m[2]]));
const dir = mkdtempSync(path.join(tmpdir(), "neev-icons-"));
const files = [];
for (const g of iconGroups) {
  mkdirSync(path.join(dir, "neev-icons", g.id), { recursive: true });
  for (const i of g.icons) {
    const [name, body] = typeof i === "string" ? [i, core[i]] : [i.name, i.svg];
    if (!body) throw new Error(`No drawing for ${name}`);
    const file = path.join("neev-icons", g.id, `${name}.svg`);
    writeFileSync(path.join(dir, file), `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>\n`);
    files.push(file);
  }
}
const zip = path.resolve("docs-site/public/icons/neev-icons.zip");
mkdirSync(path.dirname(zip), { recursive: true });
rmSync(zip, { force: true });
execFileSync("zip", ["-q", "-X", "-9", zip, ...files], { cwd: dir });
rmSync(dir, { recursive: true });
console.log(`${files.length} icons in ${path.relative(".", zip)}`);
