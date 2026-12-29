import { readFile } from "node:fs/promises";
import path from "node:path";
import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@amanthakur/neev";
import { CodeBlock } from "@/components/code-block";
import { Preview } from "@/components/preview";
import { PageHeader, PropsTable, Section } from "@/components/prose";
import { pageBySlug, pages } from "@/lib/content";
import { filesOf } from "@/lib/files";
import { REPO } from "@/lib/nav";

export const dynamicParams = false;
export function generateStaticParams() {
  return pages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = pageBySlug((await params).slug);
  return page ? { title: page.title, description: page.description } : {};
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = pageBySlug(slug);
  if (!page) notFound();
  const demo = await readFile(path.join(process.cwd(), "demos", `${slug}.tsx`), "utf8");
  const i = pages.indexOf(page);
  const [prev, next] = [pages[i - 1], pages[i + 1]];
  const imports = page.imports.filter((x) => !x.startsWith("type ")).join(", ");

  return (
    <article>
      <PageHeader title={page.title} lede={page.description}>
        <div className="tags">
          <Badge tone="outline">{page.group}</Badge>
        </div>
      </PageHeader>

      <Section title="Preview" id="preview">
        <Preview slug={slug} />
      </Section>

      <Section title="Import" id="import">
        <CodeBlock code={`import { ${imports} } from "@amanthakur/neev";`} />
      </Section>

      <Section title="Example" id="example">
        <CodeBlock code={demo} title="Example" />
      </Section>

      <Section title="Props" id="props">
        {page.props.map((p) => (
          <PropsTable key={p.component} component={p.component} extendsFrom={p.extends} rows={p.rows} />
        ))}
        {page.notes?.map((n) => <p key={n}>{n}</p>)}
      </Section>

      {page.accessibility && (
        <Section title="Accessibility" id="accessibility">
          <ul>
            {page.accessibility.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Files" id="files">
        <p>To make your own version, copy these from GitHub, together with the tokens (<code>@amanthakur/neev/tokens.css</code>). When you install the package you don’t need to.</p>
        <ul>
          {filesOf(page.imports).map(([label, files]) => (
            <li key={label}>
              {label}:{" "}
              {files.map((f, n) => (
                <Fragment key={f}>
                  {n > 0 && ", "}
                  <a href={`${REPO}/blob/main/${f}`}>
                    <code>{f.replace(/^src\//, "")}</code>
                  </a>
                </Fragment>
              ))}
            </li>
          ))}
        </ul>
      </Section>

      <nav className="pager" aria-label="Previous and next">
        {prev ? (
          <Link href={`/docs/${prev.slug}/`}>
            <span>Previous</span>
            <strong>{prev.title}</strong>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/docs/${next.slug}/`}>
            <span>Next</span>
            <strong>{next.title}</strong>
          </Link>
        )}
      </nav>
    </article>
  );
}
