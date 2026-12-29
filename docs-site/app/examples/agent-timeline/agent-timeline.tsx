"use client";

// Example agent timeline. One row for each agent, with Neev's decisions on top. Bars fill as the work moves, and a line
// joins two rows when those agents talk. The team is scripted: connect your own agents in ../_crew/jobs.ts.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Button, Icon } from "@amanthakur/neev";
import { ChoiceCard, CrewBar, Face, FinalReport, Line } from "../_crew/crew";
import { LENGTH, TEAM, WORKERS, type AgentId, type Task } from "../_crew/jobs";
import { useRun, type Run } from "../_crew/use-run";
import "./agent-timeline.css";

const pct = (t: number) => `${(t / LENGTH) * 100}%`;

export function AgentTimeline() {
  const run = useRun();
  const [open, setOpen] = useState<string | null>(null);
  const task = run.given.find((k) => k.id === open) ?? null;
  return (
    <div className="at">
      <CrewBar run={run} />
      <main className="at__main">
        <Board run={run} open={task?.id ?? null} onOpen={(id) => setOpen((was) => (was === id ? null : id))} />
        <div className="at__below">
          <Talk run={run} task={task} onClose={() => setOpen(null)} />
          <Reports run={run} onOpen={setOpen} />
          <Decide run={run} />
        </div>
      </main>
    </div>
  );
}

function Board({ run, open, onOpen }: { run: Run; open: string | null; onOpen: (id: string) => void }) {
  const board = useRef<HTMLDivElement>(null);
  const free = useRef(false);
  const second = Math.floor(run.t);
  // On a small screen, keep "now" in sight until someone scrolls the board themselves.
  useEffect(() => {
    if (second === 0) free.current = false;
    const el = board.current;
    const now = el?.querySelector<HTMLElement>(".at__now");
    if (!el || !now || free.current || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({ left: now.offsetLeft - el.clientWidth * 0.6 });
  }, [second]);
  const letGo = () => {
    free.current = true;
  };

  const talks = run.log.filter((e, i, all) => {
    if (e.type !== "said" || e.from === "neev" || e.to === "all") return false;
    // One line for a question and its answer.
    const before = all.slice(0, i).reverse().find((x) => x.type === "said");
    return !(before?.type === "said" && before.from === e.to && before.to === e.from);
  });
  const next = !run.done && !run.asking && !run.holding ? run.job.decisions.find((d) => d.at > run.t) : undefined;

  return (
    <section ref={board} className="at__board" aria-label="Timeline" tabIndex={0} onWheel={letGo} onPointerDown={letGo} onKeyDown={letGo}>
      <div className="at__rows">
        <Row id="neev" run={run}>
          {run.log.map(
            (e) =>
              e.type === "decision" && (
                <span key={e.key} className="at__decision" style={{ left: pct(e.at) }} data-late={e.at > 55 ? "" : undefined}>
                  {e.title}
                </span>
              ),
          )}
          {(run.asking || run.holding) && (
            <span className="at__decision at__decision--next" style={{ left: pct(run.job.choice.at) }}>
              {run.holding ? "Waiting for you" : "Neev is deciding"}
            </span>
          )}
          {next && run.t > 4 && (
            <span className="at__decision at__decision--next" style={{ left: pct(next.at) }} data-late={next.at > 55 ? "" : undefined}>
              Next decision
            </span>
          )}
        </Row>
        {WORKERS.map((id) => (
          <Row key={id} id={id} run={run}>
            {run.given
              .filter((k) => k.agent === id)
              .map((k) => {
                const p = run.progress(k);
                const state = p >= 1 ? "done" : p > 0 ? `${Math.round(p * 100)}% done` : k.waitsFor ? `waits for ${k.waitsFor}` : "starts soon";
                return (
                  <button key={k.id} type="button" className="at__bar" aria-label={`${k.title}, ${state}`} aria-pressed={open === k.id} style={{ left: pct(k.start), width: pct(k.end - k.start), "--p": `${p * 100}%` } as CSSProperties} onClick={() => onOpen(k.id)}>
                    <span className="at__bar-text">
                      {p >= 1 && <Icon name="check" />}
                      {k.title}
                    </span>
                  </button>
                );
              })}
          </Row>
        ))}
        <div className="at__over" aria-hidden="true">
          {talks.map((e) => {
            if (e.type !== "said" || e.to === "all") return null;
            const [a, b] = [WORKERS.indexOf(e.from), WORKERS.indexOf(e.to)].sort();
            return <span key={e.key} className="at__talk" style={{ left: pct(e.at), "--a": a + 1, "--b": b + 1 } as CSSProperties} data-live={run.t < e.at + 5 ? "" : undefined} />;
          })}
          <span className="at__now" style={{ left: pct(run.t) }}>
            <b>{run.done ? "Done" : "Now"}</b>
          </span>
        </div>
      </div>
    </section>
  );
}

function Row({ id, run, children }: { id: AgentId; run: Run; children: ReactNode }) {
  const agent = TEAM[id];
  const talking = run.talking.has(id);
  const task = run.taskOf(id);
  const working = task && run.t >= task.start && run.t < task.end;
  return (
    <div className="at__row" style={{ "--tone": agent.tone } as CSSProperties}>
      <div className="at__who">
        <Face id={id} size={44} state={talking ? "speaking" : (working && run.playing && !run.holding && !run.standing) || (id === "neev" && run.asking) ? "thinking" : "idle"} mood={run.done ? "happy" : "calm"} look={working ? "right" : "ahead"} />
        <div>
          <strong>{agent.name}</strong>
          <span>{agent.role}</span>
        </div>
      </div>
      <div className="at__track">{children}</div>
    </div>
  );
}

/** The talk about one task, or the latest talk when no task is open. */
function Talk({ run, task, onClose }: { run: Run; task: Task | null; onClose: () => void }) {
  const shown = task ? run.log.filter((e) => e.type !== "decision" && e.task === task.id) : run.log.filter((e) => e.type === "said").slice(-3);
  return (
    <section className="at__part" aria-label="Talk">
      <div className="at__part-head">
        <h2>{task ? task.title : run.done ? "What they said last" : "Talking now"}</h2>
        {task && (
          <Button size="sm" variant="ghost" onClick={onClose}>
            Show latest talk
          </Button>
        )}
      </div>
      <div className="at__lines" role="log" aria-label={task ? `Talk about ${task.title}` : "Latest talk"}>
        {shown.map((e) => (
          <Line key={`${run.job.id}-${e.key}`} entry={e} />
        ))}
        {!shown.length && <p className="at__quiet">{task ? `${TEAM[task.agent].name} has not said anything about this yet.` : "Neev is reading the goal."}</p>}
      </div>
    </section>
  );
}

function Reports({ run, onOpen }: { run: Run; onOpen: (id: string) => void }) {
  const reports = run.log.filter((e) => e.type === "report").reverse();
  return (
    <section className="at__part" aria-label="Reports to Neev">
      <div className="at__part-head">
        <h2>Reports to Neev</h2>
      </div>
      {reports.length > 0 && (
        <ul className="at__reports">
          {reports.map((e) => (
            <li key={`${run.job.id}-${e.key}`}>
              <button type="button" onClick={() => e.type === "report" && onOpen(e.task)}>
                <strong>
                  {TEAM[e.type === "report" ? e.from : "neev"].name}: {run.job.tasks.find((k) => e.type === "report" && k.id === e.task)?.title}
                </strong>
                <span>{e.text}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {!reports.length && <p className="at__quiet">The first report comes when a task is done.</p>}
    </section>
  );
}

function Decide({ run }: { run: Run }) {
  const made = run.log.filter((e) => e.type === "decision").reverse();
  if (run.done) return <FinalReport run={run} />;
  if (run.asking || run.holding)
    return (
      <div className="at__ask">
        <ChoiceCard run={run} />
      </div>
    );
  return (
    <section className="at__part" aria-label="Decisions">
      <div className="at__part-head">
        <h2>Decisions</h2>
      </div>
      {made.map((e) => (
        <Line key={`${run.job.id}-${e.key}`} entry={e} />
      ))}
      {!made.length && <p className="at__quiet">Neev has not decided anything yet.</p>}
    </section>
  );
}
