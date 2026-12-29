import type { Metadata } from "next";
import Link from "next/link";
import { GROUPS, pages } from "@/lib/content";
import { PageHeader, Section } from "@/components/prose";
import { SpecTable } from "@/components/spec";
import { MATURITY, maturityOf, type Maturity } from "@/lib/guidance";
import { Lozenge } from "@amanthakur/neev";

export const metadata: Metadata = { title: "All components", description: "Every Neev component, by group, with one line on what it is for." };

export default function Components() {
  return (
    <article>
      <PageHeader title="All components" lede="Every component, by group, with one line on what it is for." />
      <Section title="How safe is it to depend on?" id="maturity">
        <SpecTable
          label="Maturity"
          head={["Level", "What it means"]}
          rows={(Object.keys(MATURITY) as Maturity[]).map((m) => [
            <Lozenge key="m" tone={m === "Stable" ? "success" : m === "Beta" ? "info" : "warning"}>
              {m}
            </Lozenge>,
            MATURITY[m],
          ])}
        />
        <p>Components without a label in the list below are Stable.</p>
      </Section>
      {GROUPS.map((g) => (
        <section key={g} id={g.toLowerCase().replaceAll(" ", "-")} className="index-group">
          <h2>{g}</h2>
          <ul>
            {pages
              .filter((p) => p.group === g)
              .map((p) => (
                <li key={p.slug}>
                  <div className="index-group__name">
                    <Link href={`/docs/${p.slug}/`}>{p.title}</Link>
                    {maturityOf(p.slug) !== "Stable" && <Lozenge tone={maturityOf(p.slug) === "Beta" ? "info" : "warning"}>{maturityOf(p.slug)}</Lozenge>}
                  </div>
                  <p>{p.description}</p>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </article>
  );
}
