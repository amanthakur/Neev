"use client";

import { TaskPanel, type PanelTask } from "@amanthakur/neev";
import { useState } from "react";

const START: PanelTask[] = [
  { id: "pune", title: "Reply to the Pune shop", who: "You", due: "Tomorrow" },
  { id: "sheet", title: "Check the double bedsheet count", who: "Kabir", due: "Friday" },
  { id: "bagru", title: "Approve the reorder to Bagru", who: "You", due: "Today", urgent: true },
  { id: "photo", title: "Photograph the new stoles", who: "Asha", due: "Today", urgent: true },
];
const BEST = ["bagru", "photo", "pune", "sheet"];
const by = (ids: string[]) => (a: PanelTask, b: PanelTask) => ids.indexOf(a.id) - ids.indexOf(b.id);

export default function TaskPanelDemo() {
  const [tasks, setTasks] = useState(START);
  const [arranged, setArranged] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <TaskPanel
      className="demo-wide"
      headingLevel={3}
      tasks={tasks}
      onDoneChange={(id, done) => setTasks((all) => all.map((t) => (t.id === id ? { ...t, done } : t)))}
      arranging={busy}
      onArrange={() => {
        setBusy(true);
        setTimeout(() => {
          setTasks((all) => [...all].sort(by(BEST)));
          setArranged(true);
          setBusy(false);
        }, 900);
      }}
      arranged={arranged && "Due today comes first, then anything that holds up money."}
      onUndoArrange={() => {
        setTasks((all) => [...all].sort(by(START.map((t) => t.id))));
        setArranged(false);
      }}
    />
  );
}
