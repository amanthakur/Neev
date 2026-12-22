import Link from "next/link";
import { BlockPrint, Button } from "neev";
import { CodeBlock } from "@/components/code-block";
import { GroupStill } from "@/components/group-stills";
import { Showcase } from "@/components/home";
import { GROUPS, pages } from "@/lib/content";
import { REPO } from "@/lib/nav";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH;
const START = `npm install github:amanthakur/Neev`;

const USE = `import "neev/styles.css";
import { Button, StatCard } from "neev";

export default function Page() {
  return (
    <>
      <StatCard highlight label="Revenue" value="₹4,82,300" change={8.4} />
      <Button variant="primary" icon="plus">New report</Button>
    </>
  );
}`;

const EXAMPLES = [
  { slug: "dashboard", title: "Dashboard", text: "Key numbers, charts and an orders table." },
  { slug: "ai-workspace", title: "AI workspace", text: "A chat beside the document it is working on." },
  { slug: "assistant-home", title: "Assistant home", text: "Starts with what needs a decision, not a blank box." },
  { slug: "voice-agent", title: "Voice agent", text: "Talk, listen back and record a message." },
  { slug: "agent-runs", title: "Agent runs", text: "What the agents did, and the approvals they need." },
  { slug: "ask-neev", title: "Sign in", text: "One of four sign-in flows, with a one-time code." },
];

const FACTS = [
  { title: "Written from scratch", text: "Menus, tabs, the data table and the charts are Neev’s own code. The only thing it needs is React 19." },
  { title: "Plain CSS you can change", text: "Everything runs on tokens like --nv-accent, in a cascade layer, so your own CSS always wins." },
  { title: "Two chosen themes", text: "Light and dark each have their own values. Text meets WCAG AA contrast in both." },
  { title: "Keyboard and screen reader", text: "Every component is tested with axe and works without a mouse. Motion stops for people who ask for less." },
];

export default function Home() {
  return (
    <article className="home">
      <header className="hero">
        <div className="hero__words">
          <p className="hero__name">
            <span lang="hi">नीव</span> means foundation
          </p>
          <h1>Build on solid ground</h1>
          <p className="lede">A React design system for dashboards and AI products. Every component is written from scratch, for light and dark.</p>
          <div className="hero__actions">
            <Button size="lg" href={`${BASE}/docs/installation/`} variant="primary">
              Install Neev
            </Button>
            <Button size="lg" href={`${BASE}/examples/dashboard/`}>
              See the dashboard
            </Button>
          </div>
        </div>
        <BlockPrint className="hero__print" stamp />
      </header>

      <section className="home__part" aria-labelledby="showcase">
        <div className="home__head">
          <h2 id="showcase">These are the real components</h2>
          <p>Hover the chart, change the voice, ship the order. They all share one set of tokens, so they look right together.</p>
        </div>
        <Showcase />
      </section>

      <section className="home__part" aria-labelledby="components">
        <div className="home__head">
          <h2 id="components">Find a component</h2>
          <p>
            {pages.length} pages in {GROUPS.length} groups, each with a live demo, its code and notes on accessibility.{" "}
            <Link href="/docs/components/">See the full list</Link>
          </p>
        </div>
        <ul className="stills">
          {GROUPS.map((g) => {
            const n = pages.filter((p) => p.group === g).length;
            return (
              <li key={g} className="still-card">
                <GroupStill group={g} />
                <Link href={`/docs/components/#${g.toLowerCase().replaceAll(" ", "-")}`} className="still-card__link">
                  {g}
                </Link>
                <span className="still-card__count">{n} components</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="home__part" aria-labelledby="examples">
        <div className="home__head">
          <h2 id="examples">Start from a finished screen</h2>
          <p>Whole pages built only with Neev. Open one, then copy its code from GitHub.</p>
        </div>
        <ul className="shots">
          {EXAMPLES.map((e) => (
            <li key={e.slug} className="shot">
              <span className="shot__frame" aria-hidden="true">
                <img className="shot__light" src={`${BASE}/previews/${e.slug}-light.webp`} alt="" width={960} height={600} loading="lazy" />
                <img className="shot__dark" src={`${BASE}/previews/${e.slug}-dark.webp`} alt="" width={960} height={600} loading="lazy" />
              </span>
              <a className="shot__link" href={`${BASE}/examples/${e.slug}/`}>
                {e.title}
              </a>
              <span className="shot__text">{e.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="home__part home__start" aria-labelledby="start">
        <div className="home__head">
          <h2 id="start">Install it from GitHub</h2>
          <p>Add the package, import the styles once, then use any component.</p>
        </div>
        <div className="home__code">
          <CodeBlock lang="bash" code={START} />
          <CodeBlock code={USE} title="app/page.tsx" />
        </div>
      </section>

      <section className="home__part" aria-labelledby="how">
        <div className="home__head">
          <h2 id="how">How it is made</h2>
        </div>
        <dl className="facts">
          {FACTS.map((f) => (
            <div key={f.title}>
              <dt>{f.title}</dt>
              <dd>{f.text}</dd>
            </div>
          ))}
        </dl>
        <p className="home__foot">
          Neev is MIT licensed: use it in commercial products, change it and ship it. It grew out of the design system behind{" "}
          <a href="https://www.amanux.online/design-system/">Aman’s portfolio</a>, and fixes are welcome on <a href={REPO}>GitHub</a>.
        </p>
      </section>
    </article>
  );
}
