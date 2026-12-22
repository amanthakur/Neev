"use client";

// What the agents did, and what they are waiting for. Pick a run to read it from start to finish.
// All runs are made up.
import { useState } from "react";
import { Button, Lozenge, RunHistory, SegmentedControl, toast, type RunEvent } from "neev";
import { AppShell } from "../_shell/app-shell";
import "./agent-runs.css";

type Run = { id: string; title: string; agent: string; when: string; took: string; state: "waiting" | "done" | "failed"; intro: string; events: RunEvent[] };

const RUNS: Run[] = [
  {
    id: "restock",
    title: "Restock check",
    agent: "Stock helper",
    when: "Today, 02:10",
    took: "30 minutes",
    state: "waiting",
    intro: "Runs every night. It counts stock, compares prices and prepares an order. It never spends money without you.",
    events: [
      { id: "1", title: "Counted stock", detail: "3 items will run out within two weeks", time: "02:10", status: "done" },
      { id: "2", title: "Compared supplier prices", detail: "Bagru is 8% cheaper than last month, and raises its prices on 5 January", time: "02:14", status: "done" },
      { id: "3", title: "Prepared the order", detail: "4 prints, 128 pieces, within the ₹2,00,000 budget", time: "02:31", status: "done" },
      { id: "4", title: "Waiting for your approval", detail: "The order can’t be cancelled after the dye house confirms it", time: "02:40", status: "waiting" },
    ],
  },
  {
    id: "replies",
    title: "Customer replies",
    agent: "Writer",
    when: "Today, 01:30",
    took: "4 minutes",
    state: "done",
    intro: "Reads new messages and drafts replies. A person sends them.",
    events: [
      { id: "1", title: "Read 14 new messages", detail: "2 needed a reply", time: "01:30", status: "done" },
      { id: "2", title: "Checked both parcels with the courier", detail: "They left Jaipur this morning", time: "01:31", status: "done" },
      { id: "3", title: "Drafted 2 replies", detail: "Saved in Messages, not sent", time: "01:34", status: "done" },
    ],
  },
  {
    id: "prices",
    title: "Marketplace price check",
    agent: "Stock helper",
    when: "Yesterday, 23:00",
    took: "1 minute",
    state: "failed",
    intro: "Compares our prices with the marketplace each evening.",
    events: [
      { id: "1", title: "Read 48 of our prices", time: "23:00", status: "done" },
      { id: "2", title: "Couldn’t open the marketplace", detail: "It asked for a sign-in that has expired. Sign in again and run this check once more.", time: "23:01", status: "failed" },
    ],
  },
  {
    id: "week",
    title: "Week in numbers",
    agent: "Reporter",
    when: "Sunday, 18:00",
    took: "6 minutes",
    state: "done",
    intro: "Writes a one-page summary for the Monday meeting.",
    events: [
      { id: "1", title: "Added up 218 orders", detail: "₹1,06,400, up 5% on the week before", time: "18:00", status: "done" },
      { id: "2", title: "Wrote the summary", detail: "One page, in Reports", time: "18:06", status: "done" },
    ],
  },
];

const STATE = {
  waiting: { text: "Waiting for you", tone: "accent" },
  done: { text: "Finished", tone: "neutral" },
  failed: { text: "Failed", tone: "danger" },
} as const;

export function AgentRuns() {
  const [runs, setRuns] = useState(RUNS);
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState("restock");
  const shown = runs.filter((r) => filter === "all" || r.state !== "done");
  const run = runs.find((r) => r.id === openId) ?? runs[0];

  const settle = (state: "done", last: RunEvent) => setRuns((all) => all.map((r) => (r.id === run.id ? { ...r, state, events: [...r.events.slice(0, -1), last] } : r)));

  return (
    <AppShell page="runs" title="Agent runs" description="What your agents did, and what they need">
      <div className="ar">
        <section className="ar__list" aria-label="Runs">
          <SegmentedControl
            label="Show"
            size="sm"
            value={filter}
            onValueChange={setFilter}
            options={[
              { value: "all", label: "All runs" },
              { value: "open", label: "Needs attention" },
            ]}
          />
          <ul>
            {shown.map((r) => (
              <li key={r.id}>
                <button type="button" aria-current={r.id === run.id || undefined} onClick={() => setOpenId(r.id)}>
                  <strong>{r.title}</strong>
                  <span>{r.when}</span>
                  {r.state !== "done" && <Lozenge tone={STATE[r.state].tone}>{STATE[r.state].text}</Lozenge>}
                </button>
              </li>
            ))}
          </ul>
          {shown.length === 0 && <p className="shell__muted">Nothing needs you.</p>}
        </section>

        <section className="ar__run" aria-labelledby="ar-title">
          <header>
            <h2 id="ar-title">{run.title}</h2>
            <p>{run.intro}</p>
            <dl>
              <div>
                <dt>Agent</dt>
                <dd>{run.agent}</dd>
              </div>
              <div>
                <dt>Started</dt>
                <dd>{run.when}</dd>
              </div>
              <div>
                <dt>Took</dt>
                <dd>{run.took}</dd>
              </div>
              <div>
                <dt>Result</dt>
                <dd>{STATE[run.state].text}</dd>
              </div>
            </dl>
          </header>
          <RunHistory key={run.id} events={run.events} label={`Steps of ${run.title}`}>
            {run.state === "waiting" ? (
              <div className="ar__decide">
                <div className="ar__sum">
                  <strong>Order from Bagru dye house</strong>
                  <strong>₹1,84,600</strong>
                </div>
                <ul>
                  <li>
                    <span>Indigo dabu bedsheet, 40</span>
                    <span>₹92,000</span>
                  </li>
                  <li>
                    <span>Sanganeri runner, 60</span>
                    <span>₹43,500</span>
                  </li>
                  <li>
                    <span>Kantha quilt, 8</span>
                    <span>₹32,600</span>
                  </li>
                  <li>
                    <span>Hand-printed stole, 20</span>
                    <span>₹16,500</span>
                  </li>
                </ul>
                <div className="ar__actions">
                  <Button
                    variant="primary"
                    onClick={() => {
                      settle("done", { id: "4", title: "You approved the order", detail: "Sent to Bagru dye house", time: "Now", status: "done" });
                      toast.success("Order sent to Bagru");
                    }}
                  >
                    Approve order
                  </Button>
                  <Button href="../ai-workspace/">Change it</Button>
                  <Button variant="ghost" onClick={() => settle("done", { id: "4", title: "You declined the order", detail: "Nothing was sent", time: "Now", status: "done" })}>
                    Decline
                  </Button>
                </div>
              </div>
            ) : run.state === "failed" ? (
              <div className="ar__actions">
                <Button variant="primary" href="../integrations/">
                  Sign in again
                </Button>
                <Button icon="refresh" onClick={() => toast("The check will run again tonight at 23:00")}>
                  Run it tonight
                </Button>
              </div>
            ) : null}
          </RunHistory>
        </section>
      </div>
    </AppShell>
  );
}
