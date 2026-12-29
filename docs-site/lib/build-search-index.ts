// Writes lib/search-index.json: what the docs search looks through. Runs before every docs build, so the browser gets
// short entries and not the whole of content.ts.
import { writeFileSync } from "node:fs";
import { pages } from "./content.ts";
import { nav } from "./nav.ts";

const bySlug = new Map(pages.map((p) => [`/docs/${p.slug}/`, p]));
const first = (text: string) => text.match(/^.*?[.!?](?= |$)/)?.[0] ?? text;
const index = nav.flatMap((g) =>
  g.links.map((l) => {
    const page = bySlug.get(l.href);
    return { href: l.href, label: l.label, group: g.label, ...(page && { text: first(page.description), words: page.imports.join(" ").replaceAll("type ", "") }) };
  }),
);
writeFileSync(new URL("./search-index.json", import.meta.url), JSON.stringify(index));
console.log(`Search index: ${index.length} pages.`);
