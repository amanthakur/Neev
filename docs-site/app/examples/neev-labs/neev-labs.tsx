"use client";

// Example sign in for an AI tool for developers. Providers come first, because most developers sign
// in with one; the right panel explains the product in three short slides.
import { useState } from "react";
import { AgentAvatar, ProgressDots, ThemeToggle, type AgentAvatarProps } from "neev";
import { AuthFlow } from "../_auth/flow";
import "../_auth/auth.css";
import "./neev-labs.css";

type Node = { x: number; y: number; agent: Pick<AgentAvatarProps, "name" | "shape" | "color" | "expression"> };
// A 3 by 3 grid around the centre, in percent of the diagram.
const NODES: Node[] = [
  { x: 15, y: 15, agent: { name: "Researcher", shape: "pebble", color: "sky", expression: "curious" } },
  { x: 50, y: 15, agent: { name: "Writer", shape: "petal", color: "rose", expression: "happy" } },
  { x: 85, y: 15, agent: { name: "Reviewer", shape: "gem", color: "jade", expression: "focused" } },
  { x: 15, y: 50, agent: { name: "Analyst", shape: "square", color: "amber", expression: "calm" } },
  { x: 85, y: 50, agent: { name: "Translator", shape: "cloud", color: "indigo", expression: "calm" } },
  { x: 15, y: 85, agent: { name: "Designer", shape: "bloom", color: "slate", expression: "surprised" } },
  { x: 50, y: 85, agent: { name: "Coder", shape: "spark", color: "indigo", expression: "focused" } },
  { x: 85, y: 85, agent: { name: "Planner", shape: "leaf", color: "jade", expression: "sleepy" } },
];
const SLIDES = [
  { title: "Pick your agents and models", lead: "Start from ready-made agents, or bring your own model.", on: [] as number[] },
  { title: "Combine them into one crew", lead: "Connect agents so each hands its work to the next.", on: [0, 1, 2, 6] },
  { title: "Ship it to your team", lead: "Share the crew with a link. Everyone sees the same results.", on: [0, 1, 2, 6] },
];

export function NeevLabs() {
  const [slide, setSlide] = useState(0);
  const s = SLIDES[slide];
  return (
    <div className="nl">
      <div className="nl__form">
        <main className="nl__main">
          <AuthFlow
            product="Neev Labs"
            mark={
              <span className="nl-mark" aria-hidden="true">
                n
              </span>
            }
            align="center"
            providers={["Google", "GitHub"]}
            providersFirst
            signIn={{ title: "Welcome to Neev Labs", lead: "Sign in or create an account with Google or GitHub, or use your email." }}
            doneHref="../agent-builder/"
            doneLabel="Open the agent builder"
          />
        </main>
        <footer className="nl__legal">
          <p className="au-legal">
            By continuing, you agree to the <a href="#">terms of service</a> and <a href="#">privacy policy</a>.
          </p>
          <p className="au-demo">
            Example only. Try the password <code>wrong</code> or the code <code>000000</code>.
          </p>
        </footer>
      </div>

      <section className="nl__panel" aria-label="What Neev Labs does">
        <div className="nl__copy" aria-live="polite">
          <h2>{s.title}</h2>
          <p>{s.lead}</p>
        </div>
        <div className="nl__diagram" data-slide={slide} role="img" aria-label={`Diagram: Neev in the middle, joined to eight agents. ${s.title}.`}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {NODES.map((n, i) => (
              <line key={i} x1="50" y1="50" x2={n.x} y2={n.y} data-on={s.on.includes(i) || undefined} vectorEffect="non-scaling-stroke" />
            ))}
            <line x1="15" y1="15" x2="85" y2="15" vectorEffect="non-scaling-stroke" />
            <line x1="15" y1="85" x2="85" y2="85" vectorEffect="non-scaling-stroke" />
            <line x1="15" y1="15" x2="15" y2="85" vectorEffect="non-scaling-stroke" />
            <line x1="85" y1="15" x2="85" y2="85" vectorEffect="non-scaling-stroke" />
          </svg>
          {NODES.map((n, i) => (
            <span key={n.agent.name} className="nl__node" style={{ left: `${n.x}%`, top: `${n.y}%` }} data-on={s.on.includes(i) || undefined}>
              <AgentAvatar {...n.agent} size="sm" decorative state={slide === 1 && s.on.includes(i) ? "thinking" : "idle"} />
              {slide === 2 && s.on.includes(i) && <span className="nl__live">Live</span>}
            </span>
          ))}
          <span className="nl__node nl__hub" style={{ left: "50%", top: "50%" }}>
            <span className="nl-mark nl-mark--lg">n</span>
          </span>
        </div>
        <ProgressDots count={SLIDES.length} selected={slide} onSelect={setSlide} label="Slide" />
      </section>
      <div className="nl__theme">
        <ThemeToggle />
      </div>
    </div>
  );
}
