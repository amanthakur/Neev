"use client";

import { useState } from "react";
import { Button, VoiceOrb, useMicrophone, useSpeechToText, useTextToSpeech } from "@amanthakur/neev";

export default function VoiceHooksDemo() {
  const mic = useMicrophone();
  const [heard, setHeard] = useState<string[]>([]);
  const stt = useSpeechToText({ onFinal: (t) => setHeard((h) => [t, ...h].slice(0, 3)) });
  const tts = useTextToSpeech();
  return (
    <div className="demo-stack demo-narrow">
      <VoiceOrb state={mic.status === "on" ? "listening" : tts.speaking ? "speaking" : "idle"} analyser={mic.analyser} size="md" name="Microphone" showLabel />
      <div className="demo-row">
        {mic.status === "on" ? (
          <Button icon="mic-off" onClick={() => (mic.stop(), stt.stop())}>
            Turn microphone off
          </Button>
        ) : (
          <Button icon="mic" variant="primary" onClick={() => (void mic.start(), stt.supported && stt.start())}>
            Turn microphone on
          </Button>
        )}
        <Button icon="speaker" onClick={() => tts.speak("Hello from Neev. Your stock report is ready.")} disabled={!tts.supported}>
          Say hello
        </Button>
      </div>
      <p className="demo-muted" role="status">
        {mic.error ?? stt.error ?? (stt.interim || heard[0] || (stt.supported ? "Say something after turning the microphone on." : "This browser can’t turn speech into text, but the level still works."))}
      </p>
    </div>
  );
}
