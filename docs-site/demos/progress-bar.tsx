"use client";

import { Button, ProgressBar, Stack } from "@amanthakur/neev";
import { useEffect, useState } from "react";

export default function ProgressBarDemo() {
  const [v, setV] = useState(0.35);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setV((x) => (x >= 1 ? 1 : Math.min(1, x + 0.07))), 300);
    return () => clearInterval(t);
  }, [running]);
  return (
    <Stack gap="l" className="demo-stack">
      <ProgressBar label="Uploading 12 photos" value={v} showLabel appearance={v >= 1 ? "success" : "default"} />
      <ProgressBar label="Importing orders" showLabel />
      <Button size="sm" style={{ alignSelf: "flex-start" }} onClick={() => (v >= 1 ? (setV(0), setRunning(true)) : setRunning((r) => !r))}>
        {v >= 1 ? "Start again" : running ? "Pause" : "Continue upload"}
      </Button>
    </Stack>
  );
}
