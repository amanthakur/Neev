"use client";

// Example agent house. Every agent has a room. They work, talk to each other, and carry each report up to Neev, who
// decides what happens next. The team is scripted: connect your own agents in ../_crew/jobs.ts.
import { useEffect, useLayoutEffect, useRef, type CSSProperties, type RefObject } from "react";
import { ProgressBar, useReducedMotion } from "@amanthakur/neev";
import { ChoiceCard, CrewBar, Face, FinalReport, Line } from "../_crew/crew";
import { TEAM, WORKERS, type AgentId } from "../_crew/jobs";
import { CARRY, useRun, type Run } from "../_crew/use-run";
import "./agent-house.css";

type Look = "ahead" | "left" | "right" | "up" | "down";

/** Which way to look to see another agent. Neev is upstairs. */
const towards = (from: AgentId, to: AgentId): Look => {
  if (from === "neev") return "down";
  if (to === "neev") return "up";
  return WORKERS.indexOf(to) > WORKERS.indexOf(from) ? "right" : "left";
};

export function AgentHouse() {
  const run = useRun();
  const house = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const latest = [...run.log].reverse().find((e) => e.type === "decision");
  const justDecided = latest && run.t < latest.at + 4 && !run.talking.has("neev") ? latest : null;
  const neevSays = run.talking.get("neev");

  return (
    <div className="ah">
      <CrewBar run={run} />
      <main className="ah__main">
        <section className="ah__stage" aria-label="The house">
          <div ref={house} className="ah__house">
            <div className="ah__tower">
              <div className="ah__room ah__room--neev" data-room="neev" style={{ "--tone": TEAM.neev.tone } as CSSProperties}>
                <Face
                  id="neev"
                  size={136}
                  className="ah__face"
                  mood={run.done || justDecided ? "happy" : run.reading ? "focused" : "calm"}
                  state={neevSays ? "speaking" : run.asking || run.holding ? "thinking" : "idle"}
                  look={neevSays || run.reading || run.carrying.length ? "down" : "ahead"}
                />
              </div>
              <p className="ah__lead">Neev, lead agent</p>
              <p className="ah__lead-status">{run.status("neev")}</p>
              {neevSays && (
                <p key={neevSays.key} className="ah__bubble ah__bubble--neev" aria-hidden="true">
                  {neevSays.text}
                </p>
              )}
              {justDecided?.type === "decision" && (
                <p key={justDecided.key} className="ah__bubble ah__bubble--neev ah__bubble--decided" aria-hidden="true">
                  <strong>{justDecided.title}</strong>
                  {justDecided.text}
                </p>
              )}
            </div>
            <div className="ah__floor">
              {WORKERS.map((id) => (
                <Room key={id} id={id} run={run} />
              ))}
            </div>
            {!still && run.carrying.map((k) => <Paper key={`${run.job.id}-${k.id}`} house={house} from={k.agent} />)}
          </div>
        </section>
        <Side run={run} />
      </main>
    </div>
  );
}

function Room({ id, run }: { id: AgentId; run: Run }) {
  const agent = TEAM[id];
  const said = run.talking.get(id);
  const heard = [...run.talking.values()].find((e) => e.to === id || e.to === "all");
  const task = run.taskOf(id);
  const working = task && run.t >= task.start && run.t < task.end;
  const look: Look = said && said.to !== "all" ? towards(id, said.to) : heard ? towards(id, heard.from) : task && run.t >= task.end ? "up" : working ? "right" : "ahead";
  return (
    <div className="ah__cell">
      <div className="ah__room" data-room={id} data-busy={working ? "" : undefined} style={{ "--tone": agent.tone } as CSSProperties}>
        {said && (
          <p key={said.key} className="ah__bubble" aria-hidden="true">
            {said.text}
          </p>
        )}
        <Face id={id} size={104} className="ah__face" mood={run.done ? "happy" : working && !said ? "focused" : "calm"} state={said ? "speaking" : working && run.playing && !run.holding && !run.standing ? "thinking" : "idle"} look={look} />
        {working && (
          <svg className="ah__sheet" viewBox="0 0 30 38" aria-hidden="true">
            <rect width="30" height="38" rx="5" />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M7 ${10 + i * 6.2}h${i === 3 ? 9 : 16}`} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - Math.max(0, Math.min(1, run.progress(task) * 4 - i))} />
            ))}
          </svg>
        )}
      </div>
      <p className="ah__name">
        <strong>{agent.name}</strong> <span>{agent.role}</span>
      </p>
      <p className="ah__status">{run.status(id)}</p>
    </div>
  );
}

/** A report on its way from a room up to Neev. */
function Paper({ house, from }: { house: RefObject<HTMLDivElement | null>; from: AgentId }) {
  const el = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const root = house.current;
    const a = root?.querySelector(`[data-room="${from}"]`)?.getBoundingClientRect();
    const b = root?.querySelector(`[data-room="neev"]`)?.getBoundingClientRect();
    if (!root || !a || !b || !el.current?.animate) return;
    const o = root.getBoundingClientRect();
    // The house is drawn larger on big screens, so measure in its own pixels.
    const zoom = (root as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom ?? 1;
    const at = (r: DOMRect, y: number) => [(r.left + r.width / 2 - o.left) / zoom - 17, (r.top + r.height * y - o.top) / zoom];
    const [x0, y0] = at(a, 0.35);
    const [x1, y1] = at(b, 0.62);
    el.current.animate(
      [
        { transform: `translate(${x0}px, ${y0 + 20}px) scale(0.5)`, opacity: 0 },
        { transform: `translate(${x0}px, ${y0 - 14}px) rotate(-5deg)`, opacity: 1, offset: 0.24, easing: "cubic-bezier(0.5, 0, 0.2, 1)" },
        { transform: `translate(${x1}px, ${y1}px) rotate(3deg)`, opacity: 1, offset: 0.86 },
        { transform: `translate(${x1}px, ${y1 + 12}px) scale(0.6)`, opacity: 0 },
      ],
      { duration: CARRY * 1000, fill: "both" },
    );
  }, [house, from]);
  return (
    <span ref={el} className="ah__paper" style={{ "--tone": TEAM[from].tone } as CSSProperties} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

function Side({ run }: { run: Run }) {
  const log = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const count = run.log.length;
  const card = run.done ? "report" : run.asking || run.holding ? "choice" : "";
  // Follow the talk, unless someone has scrolled up to read. The cards below take room, so follow when they open too.
  useEffect(() => {
    if (count === 0) follow.current = true;
    if (follow.current) log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [count, card]);
  const onScroll = () => {
    const el = log.current;
    if (el) follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
  };
  return (
    <aside className="ah__side" aria-label="What the team is doing">
      <h2>What they are saying</h2>
      <div ref={log} className="ah__log" role="log" aria-label="Messages" tabIndex={0} onScroll={onScroll}>
        {run.log.map((e) => (
          <Line key={`${run.job.id}-${e.key}`} entry={e} />
        ))}
        {!count && <p className="ah__quiet">Neev is reading the goal.</p>}
      </div>
      {(run.asking || run.holding) && (
        <div className="ah__ask">
          <ChoiceCard run={run} />
        </div>
      )}
      {run.done && <FinalReport run={run} />}
      <ProgressBar label="Whole job" showLabel value={run.whole} />
    </aside>
  );
}
