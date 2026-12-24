"use client";

import { useCallback, useEffect, useState } from "react";
import { DONE, JOBS, TEAM, read, type AgentId, type Answer, type Job, type Task } from "./jobs";

/** How long a report takes to reach Neev, and how long Neev reads it. */
export const CARRY = 1.4;
const READS = 1.6;
/** The clock stands still this long before Neev decides alone. With the seconds before it, people get at least 20. */
const WAIT = 13.5;
const talkTime = (text: string) => Math.min(5.4, 1.5 + text.length * 0.032);

export type Entry =
  | { key: string; at: number; type: "said"; from: AgentId; to: AgentId | "all"; text: string; task?: string }
  | { key: string; at: number; type: "report"; from: AgentId; to: "neev"; text: string; task: string }
  | { key: string; at: number; type: "decision"; title: string; text: string; byYou: boolean };

/** Runs a job. The clock moves in tenths of a second and stops when you pause, when the page is hidden, or when you say
 *  that you will decide. Everything else is worked out from the time. */
export function useRun() {
  const [job, setJob] = useState<Job>(JOBS[0]);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [mine, setMine] = useState(false);
  const [picked, setPicked] = useState<Answer | null>(null);
  const [waited, setWaited] = useState(0);

  const holding = mine && picked === null;
  const running = playing && !holding && t < DONE;
  // Everyone waits for the decision: the work stands still, and only the time left to answer runs.
  const standing = picked === null && t >= job.choice.until - 0.4 && t < job.choice.until && waited < WAIT;
  useEffect(() => {
    if (!running) return;
    const step = (now: number) => Math.round((now + 0.1) * 10) / 10;
    const timer = setInterval(() => {
      if (document.hidden) return;
      if (standing) setWaited(step);
      else setT((now) => Math.min(DONE, step(now)));
    }, 100);
    return () => clearInterval(timer);
  }, [running, standing]);

  const start = useCallback((next: Job) => {
    setJob(next);
    setT(0);
    setMine(false);
    setPicked(null);
    setWaited(0);
    setPlaying(true);
  }, []);
  /** "yes" and "no" are your answer; "neev" leaves it to Neev. Either way the team goes on at once. */
  const answer = useCallback(
    (a: Answer | "neev") => {
      setMine(a !== "neev");
      if (a !== "neev") setPicked(a);
      setPlaying(true);
      setWaited(WAIT);
      setT((now) => Math.max(now, job.choice.until - 0.4));
    },
    [job],
  );

  const chosen: Answer = picked ?? "yes";
  const { choice } = job;
  const asking = t >= choice.at && t < choice.until && picked === null;

  const log: Entry[] = [
    ...job.said.map((s, i): Entry => ({ key: `s${i}`, type: "said", ...s, text: read(s.text, chosen) })),
    ...job.tasks.map((k): Entry => ({ key: `r${k.id}`, type: "report", at: k.end + CARRY, from: k.agent, to: "neev", text: read(k.report, chosen), task: k.id })),
    ...job.decisions.map((d, i): Entry => ({ key: `d${i}`, type: "decision", at: d.at, title: read(d.title, chosen), text: read(d.why, chosen), byYou: i === 2 && picked !== null })),
  ]
    .filter((e) => e.at <= t)
    .sort((a, b) => a.at - b.at);

  /** What each agent is saying right now. */
  const talking = new Map<AgentId, Extract<Entry, { type: "said" }>>();
  for (const e of log) if (e.type === "said" && t < e.at + talkTime(e.text)) talking.set(e.from, e);

  const progress = (k: Task) => Math.max(0, Math.min(1, (t - k.start) / (k.end - k.start)));
  const taskOf = (id: AgentId) => job.tasks.filter((k) => k.agent === id && k.given <= t).find((k) => t < k.end + CARRY) ?? null;
  const carrying = job.tasks.filter((k) => t >= k.end && t < k.end + CARRY);
  const reading = job.tasks.find((k) => t >= k.end + CARRY && t < k.end + CARRY + READS);
  const done = t >= DONE;

  const status = (id: AgentId): string => {
    if (id === "neev") {
      if (done) return "The report is ready";
      if (holding) return "Waiting for you";
      if (asking) return "Deciding";
      if (reading) return `Reading ${TEAM[reading.agent].name}’s report`;
      if (talking.has("neev")) return "Giving out the work";
      return t < 1 ? "Reading the goal" : "Watching the work";
    }
    if (done) return "Done";
    const said = talking.get(id);
    const task = taskOf(id);
    if (task && t >= task.end) return "Taking the report to Neev";
    if (said && said.to !== "all") return `Talking to ${TEAM[said.to].name}`;
    if (task && standing && t >= task.start) return "Waiting for Neev";
    if (task && t >= task.start) return task.title;
    if (task?.waitsFor) return `Waiting for ${task.waitsFor}`;
    if (task) return "Getting ready";
    return job.tasks.some((k) => k.agent === id && k.end <= t) ? "Done for now" : "Free";
  };

  return {
    job,
    t,
    playing,
    done,
    holding,
    asking,
    standing,
    /** Seconds until Neev decides without you. */
    left: Math.max(0, Math.ceil(choice.until - t + (picked === null ? WAIT - waited : 0))),
    chosen,
    byYou: picked !== null,
    log,
    talking,
    carrying,
    reading,
    status,
    progress,
    taskOf,
    given: job.tasks.filter((k) => k.given <= t),
    finished: job.tasks.filter((k) => k.end + CARRY <= t).length,
    whole: Math.min(1, t / DONE),
    start,
    answer,
    toggle: () => setPlaying((p) => !p),
    decideMyself: () => setMine(true),
  };
}
export type Run = ReturnType<typeof useRun>;
