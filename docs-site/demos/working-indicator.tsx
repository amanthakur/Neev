"use client";

import { useState } from "react";
import { Button, WorkingIndicator } from "@amanthakur/neev";

export default function WorkingIndicatorDemo() {
  const [start, setStart] = useState<number | null>(() => Date.now());
  return (
    <div className="demo-wide demo-stack">
      {start ? <WorkingIndicator label="Reading 3 contracts" startedAt={start} onStop={() => setStart(null)} /> : <Button onClick={() => setStart(Date.now())}>Start again</Button>}
    </div>
  );
}
