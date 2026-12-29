import { readFile } from "node:fs/promises";
import path from "node:path";
import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Lozenge } from "@amanthakur/neev";
import { CodeBlock } from "@/components/code-block";
import { Preview } from "@/components/preview";
import { PageHeader, PropsTable, Section } from "@/components/prose";
import { pageBySlug, pages } from "@/lib/content";
import { filesOf } from "@/lib/files";
import { CHOICES, MATURITY, guidance, maturityOf } from "@/lib/guidance";
import { SpecTable } from "@/components/spec";
import { REPO } from "@/lib/nav";

export const dynamicParams = false;
export function generateStaticParams() {
  return pages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = pageBySlug((await params).slug);
  return page ? { title: page.title, description: page.description } : {};
}

/** Guidance is plain text; words between backticks are code. */
function Words({ children }: { children: string }) {
  return children.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = pageBySlug(slug);
  if (!page) notFound();
  const demo = await readFile(path.join(process.cwd(), "demos", `${slug}.tsx`), "utf8");
  const i = pages.indexOf(page);
  const [prev, next] = [pages[i - 1], pages[i + 1]];
  const guide = guidance[slug];
  const level = maturityOf(slug);
  const choice = CHOICES.find((c) => c.rows.some(([s]) => s === slug));
  const imports = page.imports.filter((x) => !x.startsWith("type ")).join(", ");

  return (
    <article>
      <PageHeader title={page.title} lede={page.description}>
        <div className="tags">
          <Badge tone="outline">{page.group}</Badge>
          <Lozenge tone={level === "Stable" ? "success" : level === "Beta" ? "info" : "warning"}>{level}</Lozenge>
          <span className="tags__note">{MATURITY[level]}</span>
        </div>
      </PageHeader>

      <Section title="Preview" id="preview">
        <Preview slug={slug} />
      </Section>

      <Section title="When to use it" id="when">
        <dl className="guide">
          <div>
            <dt>Use it for</dt>
            <dd>
              <Words>{guide.use}</Words>
            </dd>
          </div>
          <div>
            <dt>Not for</dt>
            <dd>
              <Words>{guide.avoid}</Words>
            </dd>
          </div>
        </dl>
        {choice && (
          <>
            <h3>{choice.title}</h3>
            <SpecTable
              label={choice.title}
              head={["Component", "Choose it for", "Example"]}
              rows={choice.rows.map(([s, why, example]) => [
                s === slug ? (
                  <strong key="c">{pageBySlug(s)!.title}, this page</strong>
                ) : (
                  <Link key="c" href={`/docs/${s}/`}>
                    {pageBySlug(s)!.title}
                  </Link>
                ),
                why,
                example,
              ])}
            />
          </>
        )}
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

      <Section title="States" id="states">
        <p>
          <Words>{guide.states}</Words>
        </p>
      </Section>

      <Section title="Keyboard" id="keyboard">
        <p>
          <Words>{guide.keys}</Words>
        </p>
      </Section>

      <Section title="Accessibility" id="accessibility">
        <ul>
          {[...(page.accessibility ?? []), ...(guide.access ? [guide.access] : [])].map((a) => (
            <li key={a}>
              <Words>{a}</Words>
            </li>
          ))}
        </ul>
      </Section>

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
