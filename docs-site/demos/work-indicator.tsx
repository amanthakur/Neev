"use client";

import { useEffect, useState } from "react";
import { Button, WorkIndicator } from "@amanthakur/neev";

export default function WorkIndicatorDemo() {
  const [read, setRead] = useState(1);
  const [start] = useState(() => Date.now());
  useEffect(() => {
    if (read >= 4) return;
    const t = setTimeout(() => setRead(read + 1), 1400);
    return () => clearTimeout(t);
  }, [read]);
  return (
    <div className="demo-stack">
      <WorkIndicator startedAt={start}>Comparing the renewal dates</WorkIndicator>
      <WorkIndicator progress={read / 4} done={read >= 4}>
        {read >= 4 ? "Read 4 contracts" : `Reading contract ${read} of 4`}
      </WorkIndicator>
      <Button size="sm" onClick={() => setRead(1)}>
        Read them again
      </Button>
    </div>
  );
}
