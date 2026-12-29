"use client";

import { useState } from "react";
import { AudioMessage, VoiceRecorder, type Recording } from "@amanthakur/neev";

export default function VoiceRecorderDemo() {
  const [kept, setKept] = useState<Recording[]>([]);
  return (
    <div className="demo-stack demo-narrow">
      <VoiceRecorder maxSeconds={60} onSave={(r) => setKept((k) => [r, ...k])} />
      {kept.map((r) => (
        <AudioMessage key={r.url} src={r.url} duration={r.duration} label="Kept recording" />
      ))}
    </div>
  );
}
