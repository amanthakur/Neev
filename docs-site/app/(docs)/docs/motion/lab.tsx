"use client";

// The Motion lab: six live examples, each teaching one rule, and one switch that shows how every
// example falls back when people ask for reduced motion.
import { useEffect, useState, type ReactNode } from "react";
import { Switch, useReducedMotion } from "@amanthakur/neev";
import { CurvePlayground, OriginDemo, ThrowDemo } from "./lab-basics";
import { AiChoreography, CardDetail, MotionBudget } from "./lab-advanced";
import "./lab.css";

function Experiment({ n, title, rule, children }: { n: number; title: string; rule: string; children: ReactNode }) {
  return (
    <section className="ml-exp" aria-labelledby={`ml-${n}`}>
      <header>
        <h3 id={`ml-${n}`}>
          {title}
        </h3>
        <p>{rule}</p>
      </header>
      {children}
    </section>
  );
}

export function MotionLab() {
  const system = useReducedMotion();
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (system) setPreview(true);
  }, [system]);
  const reduced = preview || system;

  return (
    <div className="ml" data-reduced={reduced || undefined}>
      <div className="ml-switch">
        <Switch label="Preview reduced motion" checked={reduced} disabled={system} onCheckedChange={setPreview} />
        <p className="ml-note">
          {system
            ? "Your device asks for reduced motion, so the lab shows the reduced version."
            : "See how each example behaves for people who turn motion down: fades and instant moves, nothing that slides or bounces."}
        </p>
      </div>
      <Experiment n={1} title="Curve playground" rule="Pick the curve for the job. Compare two side by side, and slow them down to see why they feel different.">
        <CurvePlayground reduced={reduced} />
      </Experiment>
      <Experiment n={2} title="Grows from where you tapped" rule="Motion starts where the action happened, so people's eyes are already in the right place.">
        <OriginDemo reduced={reduced} />
      </Experiment>
      <Experiment n={3} title="A sheet you can throw" rule="Follow the gesture, keep its speed, and let people grab things mid-flight. Nobody waits for an animation.">
        <ThrowDemo reduced={reduced} />
      </Experiment>
      <Experiment n={4} title="Card to detail" rule="When a view changes, move what people were looking at into its new place, so they never lose it.">
        <CardDetail reduced={reduced} />
      </Experiment>
      <Experiment n={5} title="An AI answer, step by step" rule="AI motion shows progress, never decoration. Every stage says something true, and Stop works at once.">
        <AiChoreography reduced={reduced} />
      </Experiment>
      <Experiment n={6} title="Motion budget" rule="Brief and precise beats showy. Spread a list’s arrival over 150ms at most, so the whole list lands in about 400ms.">
        <MotionBudget reduced={reduced} />
      </Experiment>
    </div>
  );
}
