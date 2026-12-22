import type { Metadata } from "next";
import Link from "next/link";
import { GROUPS, pages } from "@/lib/content";
import { PageHeader } from "@/components/prose";

export const metadata: Metadata = { title: "All components", description: "Every Neev component, by group, with one line on what it is for." };

export default function Components() {
  return (
    <article>
      <PageHeader title="All components" lede="Every component, by group, with one line on what it is for." />
      {GROUPS.map((g) => (
        <section key={g} id={g.toLowerCase().replaceAll(" ", "-")} className="index-group">
          <h2>{g}</h2>
          <ul>
            {pages
              .filter((p) => p.group === g)
              .map((p) => (
                <li key={p.slug}>
                  <Link href={`/docs/${p.slug}/`}>{p.title}</Link>
                  <span>{p.description}</span>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </article>
  );
}
