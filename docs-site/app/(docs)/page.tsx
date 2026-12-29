import Link from "next/link";
import { Film } from "@/components/film";
import { Lineup } from "@/components/lineup";
import { Button } from "@amanthakur/neev";
import { CodeBlock } from "@/components/code-block";
import { GroupStill } from "@/components/group-stills";
import { AiBoard, Stage } from "@/components/home";
import { GROUPS, pages } from "@/lib/content";
import { REPO } from "@/lib/nav";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH;
const START = `npm install github:amanthakur/Neev`;

const USE = `import "@amanthakur/neev/styles.css";
import { Button, StatCard } from "@amanthakur/neev";

export default function Page() {
  return (
    <>
      <StatCard plain label="Revenue" value="₹4,82,300" change={8.4} />
      <Button variant="primary">New report</Button>
    </>
  );
}`;

const EXAMPLES = [
  { slug: "dashboard", title: "Overview", text: "One number, one chart, then the orders." },
  { slug: "neev-ai-native", title: "Neev-AI-Native", text: "The front door of an AI app: ask, talk or start from an idea." },
  { slug: "group-call", title: "Group call", text: "People in arched windows, and an agent who asks before she takes notes." },
  { slug: "agent-house", title: "Agent house", text: "Agents talk, work and report to Neev, who decides." },
  { slug: "assistant-home", title: "Assistant home", text: "Files, calls and tasks to start from, in the order you like." },
  { slug: "ai-chat", title: "AI chat", text: "An answer with its table, its sources and what to ask next." },
  { slug: "sign-in", title: "Sign in", text: "One of five pages, with codes, passkeys and a reset." },
  { slug: "ai-workspace", title: "AI workspace", text: "A chat beside the document it is working on." },
  { slug: "agent-timeline", title: "Agent timeline", text: "Who does what, who talked to whom, and every decision." },
];

const FACTS = [
  { title: "Written from scratch", text: "Menus, tabs, the data table and the charts are Neev’s own code. The only thing it needs is React 19." },
  { title: "Plain CSS you can change", text: "Everything runs on tokens like --nv-accent, in a cascade layer, so your own CSS always wins." },
  { title: "Two chosen themes", text: "Light and dark each have their own values. Text meets WCAG AA contrast in both." },
  { title: "Keyboard and screen reader", text: "Every component is checked with axe in a real browser and works without a mouse. Motion stops for people who ask for less." },
];

export default function Home() {
  return (
    <article className="home">
      <header className="hero">
        <div className="hero__say">
          <h1>Build on solid ground</h1>
          <p className="lede">Neev is a React design system for dashboards and AI products. The name is Hindi for foundation.</p>
          <div className="hero__actions">
            <Button size="lg" href={`${BASE}/docs/installation/`} variant="primary">
              Install Neev
            </Button>
            <Button size="lg" href={`${BASE}/docs/components/`}>
              Browse components
            </Button>
          </div>
        </div>
        <Lineup />
      </header>

      <Stage />

      <section className="home__part" aria-labelledby="film">
        <div className="home__head">
          <h2 id="film">Every door opens another</h2>
          <p>
            Neev is an arch with two letters for eyes and a door for a mouth. Meet its family in 18 seconds, then see the <Link href="/docs/brand/">brand page</Link>.
          </p>
        </div>
        <Film />
      </section>

      <section className="home__part" aria-labelledby="ai">
        <div className="home__head">
          <h2 id="ai">AI that shows its work and asks first</h2>
          <p>
            Agents report each step, answers name their sources, and nothing is sent or bought until a person says yes. Try them; they are the real components.{" "}
            <Link href="/docs/ai/">Designing for AI</Link>
          </p>
        </div>
        <AiBoard />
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
