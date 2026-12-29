"use client";

// The parts both agent templates share: the bar on top, one message, the choice, the final report and the goal picker.
import { useState } from "react";
import { Button, CopyButton, Dialog, DialogClose, DialogContent, DialogFooter, NeevCharacter, NeevIcon, Radio, RadioGroup, ThemeToggle, VisuallyHidden, type NeevCharacterProps } from "@amanthakur/neev";
import { JOBS, TEAM, read, type AgentId } from "./jobs";
import type { Entry, Run } from "./use-run";
import "./crew.css";

export function Face({ id, ...props }: { id: AgentId } & Omit<NeevCharacterProps, "kind" | "color">) {
  return <NeevCharacter kind={TEAM[id].kind} color={TEAM[id].color} {...props} />;
}

export function CrewBar({ run }: { run: Run }) {
  const [open, setOpen] = useState(false);
  const [goal, setGoal] = useState(run.job.id);
  return (
    <header className="crew-bar">
      <NeevIcon size={36} label="Neev" />
      {/* Always here, so that screen readers hear the question the moment it comes. */}
      <VisuallyHidden role="status">
        {run.asking && !run.holding ? `${run.job.choice.question} ${run.job.choice.detail} Neev decides in 20 seconds. To answer yourself, press I will decide.` : ""}
      </VisuallyHidden>
      <div className="crew-bar__title">
        <h1>{run.job.goal}</h1>
        <p>
          {run.finished} of {run.job.tasks.length} tasks done
          {run.done ? "" : !run.playing ? ", paused" : run.holding ? ", waiting for you" : ""}
        </p>
      </div>
      <ThemeToggle className="crew-bar__theme" />
      <div className="crew-bar__do">
        {run.done ? (
          <Button icon="refresh" onClick={() => run.start(run.job)}>
            Run again
          </Button>
        ) : (
          <Button icon={run.playing ? "pause" : "play"} onClick={run.toggle} disabled={run.holding}>
            {run.playing ? "Pause" : "Go on"}
          </Button>
        )}
        <Button
          variant="primary"
          onClick={() => {
            setGoal(run.job.id);
            setOpen(true);
          }}
        >
          Give a new goal
        </Button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="What should the team do?" description="This example knows two jobs. With your own agents, people would type any goal here.">
          <RadioGroup label="Goal" value={goal} onValueChange={setGoal}>
            {JOBS.map((j) => (
              <Radio key={j.id} value={j.id} label={j.goal} description={j.brief} />
            ))}
          </RadioGroup>
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
            <Button
              variant="primary"
              onClick={() => {
                setOpen(false);
                run.start(JOBS.find((j) => j.id === goal) ?? JOBS[0]);
              }}
            >
              Start the team
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}

export function Line({ entry }: { entry: Entry }) {
  if (entry.type === "decision")
    return (
      <div className="crew-line crew-line--decision">
        <Face id="neev" size={36} mood="happy" />
        <div>
          <p className="crew-line__who">
            <strong>{entry.byYou ? "You decided" : "Neev decided"}</strong>
          </p>
          <p>
            <strong>{entry.title}.</strong> {entry.text}
          </p>
        </div>
      </div>
    );
  return (
    <div className="crew-line">
      <Face id={entry.from} size={36} />
      <div>
        <p className="crew-line__who">
          <strong>{TEAM[entry.from].name}</strong> to {entry.to === "all" ? "everyone" : TEAM[entry.to].name}
          {entry.type === "report" && <span className="crew-line__tag">Report</span>}
        </p>
        <p>{entry.text}</p>
      </div>
    </div>
  );
}

/** The one big choice. Neev makes it after a few seconds, unless you say that you will. */
export function ChoiceCard({ run }: { run: Run }) {
  const { choice } = run.job;
  return (
    <section className="crew-card" aria-label="A choice for Neev or you">
      <div className="crew-card__head">
        <Face id="neev" size={40} state="thinking" />
        <h2>{choice.question}</h2>
      </div>
      <p>{choice.detail}</p>
      <div className="crew-card__do">
        {run.holding ? (
          <>
            <Button variant="primary" onClick={() => run.answer("yes")}>
              {choice.yes}
            </Button>
            <Button onClick={() => run.answer("no")}>{choice.no}</Button>
            <Button variant="ghost" onClick={() => run.answer("neev")}>
              Let Neev decide
            </Button>
          </>
        ) : (
          <>
            <Button variant="primary" onClick={run.decideMyself}>
              I will decide
            </Button>
            <Button variant="ghost" onClick={() => run.answer("neev")}>
              Let Neev decide now
            </Button>
            <span className="crew-card__left">{run.playing ? `Neev decides in ${run.left} ${run.left === 1 ? "second" : "seconds"}` : "Paused"}</span>
          </>
        )}
      </div>
    </section>
  );
}

/** What Neev hands over at the end. */
export function FinalReport({ run }: { run: Run }) {
  const { job, chosen } = run;
  const facts = job.facts.map((f) => ({ label: f.label, value: read(f.value, chosen) }));
  const text = [job.goal, read(job.summary, chosen), ...facts.map((f) => `${f.label}: ${f.value}`)].join("\n");
  return (
    <section className="crew-card crew-card--report" aria-label="Neev’s report">
      <div className="crew-card__head">
        <Face id="neev" size={40} mood="happy" />
        <h2>Neev’s report</h2>
      </div>
      <p>{read(job.summary, chosen)}</p>
      <dl>
        {facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
      <div className="crew-card__do">
        <CopyButton value={text} label="Copy report" />
      </div>
    </section>
  );
}
