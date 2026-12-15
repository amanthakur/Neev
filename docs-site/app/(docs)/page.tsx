import Link from "next/link";
import { Button, Card, CardHeader } from "neev";
import { CodeBlock } from "@/components/code-block";
import { Section } from "@/components/prose";
import { GROUPS, pages } from "@/lib/content";
import { REPO } from "@/lib/nav";

const START = `npm install github:amanthakur/Neev`;

const USE = `import "neev/styles.css";
import { Button, StatCard } from "neev";

export default function Page() {
  return (
    <>
      <StatCard label="Revenue" value="₹4,82,300" change={8.4} changeLabel="vs November" />
      <Button variant="primary" icon="plus">New report</Button>
    </>
  );
}`;

export default function Home() {
  return (
    <article>
      <header className="page-header">
        <p className="mono muted" style={{ margin: 0, fontSize: "0.75rem", fontWeight: 600 }}>
          Version 1.0, MIT licence
        </p>
        <h1>Neev</h1>
        <p className="lede">
          A free design system for dashboards and apps, written from scratch in React. Install it from GitHub, import the components you need,
          and change anything with CSS.
        </p>
        <p className="lede" style={{ fontSize: "1rem" }}>
          Neev is Hindi for foundation. It grew out of the design system behind{" "}
          <a href="https://www.amanux.online/design-system/">Aman’s portfolio</a>: neutral greys carry the interface, and one purple marks what you
          can act on.
        </p>
        <div className="tags" style={{ marginTop: "0.5rem" }}>
          <Button href={`${process.env.NEXT_PUBLIC_BASE_PATH}/docs/installation/`} variant="primary">
            Install Neev
          </Button>
          <Button href={`${process.env.NEXT_PUBLIC_BASE_PATH}/examples/dashboard/`} icon="grid">
            See the example dashboard
          </Button>
        </div>
      </header>

      <Section title="Quick start" id="start">
        <p>Install it straight from this repository. There is no other package to add: Neev only needs React 19.</p>
        <CodeBlock lang="bash" code={START} />
        <p>Import the styles once, then use any component.</p>
        <CodeBlock code={USE} title="app/page.tsx" />
      </Section>

      <Section title="What you get" id="contents">
        <div className="cards">
          {GROUPS.filter((g) => pages.some((p) => p.group === g)).map((g) => (
            <Card key={g}>
              <CardHeader
                title={g}
                description={
                  <>
                    {pages
                      .filter((p) => p.group === g)
                      .map((p, i) => (
                        <span key={p.slug}>
                          {i > 0 && ", "}
                          <Link href={`/docs/${p.slug}/`}>{p.title}</Link>
                        </span>
                      ))}
                  </>
                }
              />
            </Card>
          ))}
        </div>
      </Section>

      <Section title="How it is made" id="how">
        <ul>
          <li>Written by hand in React 19 and TypeScript. No UI library underneath: menus, tabs, tooltips, the data table and the charts are all Neev’s own code.</li>
          <li>Plain CSS on design tokens like <code>--nv-accent</code>. It works with Tailwind, CSS modules or nothing at all, and your CSS always wins because Neev’s sits in a cascade layer.</li>
          <li>Light and dark themes with chosen values, not inverted ones. Geist and Geist Mono are bundled.</li>
          <li>Keyboard and screen reader support on every component, tested with axe. Text meets WCAG AA contrast in both themes.</li>
          <li>Dense like a working tool: 14px text and 32px controls with a mouse, 44px controls on touch screens. Motion stops for people who ask for less.</li>
        </ul>
      </Section>

      <Section title="Use it at work" id="licence">
        <p>
          Neev is MIT licensed: use it in commercial products, change it and ship it without asking. Ideas and fixes are welcome on{" "}
          <a href={REPO}>GitHub</a>.
        </p>
      </Section>
    </article>
  );
}
