"use client";

import { AudioMessage, Button, RecordingBar, useRecorder } from "@amanthakur/neev";

export default function RecordingBarDemo() {
  const rec = useRecorder({ maxSeconds: 60 });
  const live = rec.state === "recording" || rec.state === "paused";
  if (rec.recording) {
    return (
      <div className="demo-stack">
        <AudioMessage src={rec.recording.url} duration={rec.recording.duration} label="Your note" />
        <Button onClick={rec.discard}>Record another</Button>
      </div>
    );
  }
  if (!live && rec.mic.status !== "asking" && !rec.mic.error) {
    return (
      <Button icon="mic" onClick={() => void rec.start()}>
        Record a note
      </Button>
    );
  }
  return (
    <div className="demo-wide">
      <RecordingBar
        state={rec.state === "paused" ? "paused" : live ? "recording" : "asking"}
        elapsed={rec.elapsed}
        analyser={rec.mic.analyser}
        error={rec.mic.error}
        onCancel={rec.discard}
        onPause={rec.pause}
        onResume={rec.resume}
        onDone={rec.stop}
      />
    </div>
  );
}
