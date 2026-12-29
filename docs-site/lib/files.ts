// Works out which source files a component needs, by following its imports. Runs while the docs are built.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "..");
const read = (f: string) => readFileSync(path.join(ROOT, f), "utf8");
const STYLES = readdirSync(path.join(ROOT, "src/styles")).map((f) => {
  const css = read(`src/styles/${f}`);
  // A class belongs to the stylesheet that styles it on its own, not to those that mention it inside something else.
  const classes = new Set([...css.matchAll(/^\.(nv-[a-z0-9]+(?:-[a-z0-9]+)*(?:__[a-z0-9-]+)?)(?: \{|,$|, )/gm)].map((m) => m[1]).filter((c) => c !== "nv-icon"));
  return { file: `src/styles/${f}`, classes, sized: css.includes("var(--nv-c-") };
});
/** Styles that belong to the whole system, not to one component. */
const COMMON = new Set(["src/styles/z-motion.css", "src/styles/z-z-forced.css"]);

const index = new Map<string, string>();
for (const m of read("src/index.ts").matchAll(/export \{([^}]*)\} from "(\.[^"]+)"/g))
  for (const name of m[1].split(",")) index.set(name.trim().replace(/^type /, "").split(" as ").at(-1)!, path.posix.join("src", m[2]));
for (const m of read("src/index.ts").matchAll(/export \* from "(\.[^"]+)"/g)) {
  const f = path.posix.join("src", m[1]);
  for (const x of read(f).matchAll(/export (?:function|const|class) (\w+)/g)) index.set(x[1], f);
}

/** Groups of files, the component's own first. */
export function filesOf(imports: string[]): [string, string[]][] {
  const own = [...new Set(imports.map((i) => index.get(i.replace(/^type /, ""))).filter((f): f is string => !!f))];
  const all = new Set(own);
  for (const f of all)
    for (const m of read(f).matchAll(/from "(\.[^"]+)"/g)) {
      const next = path.posix.join(path.posix.dirname(f), m[1]);
      if (existsSync(path.join(ROOT, next))) all.add(next);
    }
  const text = [...all].map(read).join("\n");
  const used = new Set([...text.matchAll(/\bnv-[a-z0-9]+(?:-[a-z0-9]+)*(?:__[a-z0-9-]+)?/g)].map((m) => m[0]));
  const found = STYLES.filter((s) => !COMMON.has(s.file) && s.file !== "src/styles/base.css" && [...s.classes].some((c) => used.has(c)));
  const styles = found.map((s) => s.file);
  if (found.some((s) => s.sized) && !styles.includes("src/styles/size.css")) styles.push("src/styles/size.css");
  const rest = [...all].filter((f) => !own.includes(f)).sort();
  const groups: [string, string[]][] = [
    ["Component", own],
    ["Other components it uses", rest.filter((f) => !f.startsWith("src/lib/") && !f.startsWith("src/icons/"))],
    ["Helpers and icons", rest.filter((f) => f.startsWith("src/lib/") || f.startsWith("src/icons/"))],
    ["Styles", ["src/styles/base.css", ...styles]],
  ];
  return groups.filter(([, f]) => f.length > 0);
}
