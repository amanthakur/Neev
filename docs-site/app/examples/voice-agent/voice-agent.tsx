"use client";

// Example: Talk to Neev. A voice agent with a call, voice notes and a recordings library.
// Replies are scripted. The page asks for the microphone only when you press a button,
// and keeps recordings only in this browser.
import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Field,
  Lozenge,
  SegmentedControl,
  Select,
  Sheet,
  Switch,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTrigger,
  ThemeToggle,
  Toaster,
  VoiceOrb,
  useTextToSpeech,
} from "neev";
import { Call } from "./call";
import { Notes } from "./notes";
import { Recordings } from "./recordings";
import type { Turn } from "./data";
import "./voice-agent.css";

export type VoiceSettings = {
  deviceId?: string;
  voice?: string;
  rate: number;
  lang: string;
  keepTranscript: boolean;
};
const KEY = "neev-example-voice";

export function VoiceAgent() {
  const [settings, setSettings] = useState<VoiceSettings>({
    rate: 1,
    lang: "en-IN",
    keepTranscript: false,
  });
  const [turns, setTurnsState] = useState<Turn[]>([]);
  const [tab, setTab] = useState("call");
  const [open, setOpen] = useState(false);
  const [micOn, setMicOn] = useState({ call: false, notes: false });
  const [saved, setSaved] = useState(0);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const tts = useTextToSpeech({ lang: settings.lang });

  // Settings, and the transcript only if people chose to keep it.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const v = JSON.parse(raw) as { settings?: VoiceSettings; turns?: Turn[] };
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (v.settings) setSettings(v.settings);
      if (v.settings?.keepTranscript && v.turns) setTurnsState(v.turns);
    } catch {
      /* start fresh */
    }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          settings,
          turns: settings.keepTranscript ? turns : [],
        }),
      );
    } catch {
      /* storage blocked: settings last for this visit */
    }
  }, [settings, turns]);
  useEffect(() => {
    if (!open || !navigator.mediaDevices?.enumerateDevices) return;
    void navigator.mediaDevices
      .enumerateDevices()
      .then((d) => setDevices(d.filter((x) => x.kind === "audioinput")));
  }, [open]);

  const setTurns = useCallback(
    (fn: (t: Turn[]) => Turn[]) => setTurnsState(fn),
    [],
  );
  const onCallMic = useCallback(
    (on: boolean) => setMicOn((m) => ({ ...m, call: on })),
    [],
  );
  const onNotesMic = useCallback(
    (on: boolean) => setMicOn((m) => ({ ...m, notes: on })),
    [],
  );
  const set = (patch: Partial<VoiceSettings>) =>
    setSettings((s) => ({ ...s, ...patch }));
  const anyMic = micOn.call || micOn.notes;

  return (
    <div className="va">
      <header className="va-head">
        <div className="va-brand">
          <VoiceOrb
            state={anyMic ? "listening" : "idle"}
            size="sm"
            name="Neev"
            className="va-brand__orb"
          />
          <div>
            <h1>Talk to Neev</h1>
            <p>Ask about sales, stock and orders, out loud.</p>
          </div>
        </div>
        <div className="va-head__end">
          <span role="status" className="va-micstate">
            {anyMic && (
              <Lozenge tone="danger">
                <span className="va-dot" aria-hidden="true" /> Microphone on
              </Lozenge>
            )}
          </span>
          <ThemeToggle />
          <Button icon="settings" onClick={() => setOpen(true)}>
            Voice settings
          </Button>
        </div>
      </header>

      <main className="va-main">
        <Tabs
          defaultValue="call"
          value={tab}
          onValueChange={setTab}
          variant="line"
          className="va-tabs"
        >
          <TabsList aria-label="Voice">
            <TabsTrigger value="call" icon="phone">
              Call
            </TabsTrigger>
            <TabsTrigger value="notes" icon="mic">
              Voice notes
            </TabsTrigger>
            <TabsTrigger value="recordings" icon="list">
              Recordings
            </TabsTrigger>
          </TabsList>
          <TabsPanel value="call">
            <Call
              settings={settings}
              turns={turns}
              setTurns={setTurns}
              onMic={onCallMic}
            />
          </TabsPanel>
          <TabsPanel value="notes">
            <Notes
              settings={settings}
              onMic={onNotesMic}
              onSaved={() => setSaved((n) => n + 1)}
            />
          </TabsPanel>
          <TabsPanel value="recordings">
            <Recordings version={saved} onRecord={() => setTab("notes")} />
          </TabsPanel>
        </Tabs>
      </main>

      <p className="va-foot">
        Example only: Neev’s answers are scripted, and the numbers are made up.
        Your browser may send speech to its own service to turn it into text;
        this page uploads nothing, and recordings stay on this device.
      </p>

      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Voice settings"
        description="Changes apply to your next call or note."
        detents={["large"]}
      >
        <div className="va-settings">
          <Field
            label="Microphone"
            description={
              devices.some((d) => d.label)
                ? undefined
                : "Names appear after you allow the microphone once."
            }
          >
            <Select
              value={settings.deviceId ?? ""}
              onChange={(e) => set({ deviceId: e.target.value || undefined })}
            >
              <option value="">Device default</option>
              {devices.map((d, i) => (
                <option key={d.deviceId || i} value={d.deviceId}>
                  {d.label || `Microphone ${i + 1}`}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Language"
            description="For both listening and speaking."
          >
            <Select
              value={settings.lang}
              onChange={(e) => set({ lang: e.target.value })}
            >
              <option value="en-IN">English (India)</option>
              <option value="en-US">English (US)</option>
              <option value="en-GB">English (UK)</option>
              <option value="hi-IN">Hindi</option>
            </Select>
          </Field>
          <Field
            label="Neev’s voice"
            description={
              tts.supported
                ? undefined
                : "This browser can’t speak, so replies show as text."
            }
          >
            <Select
              value={settings.voice ?? ""}
              onChange={(e) => set({ voice: e.target.value || undefined })}
              disabled={!tts.supported}
            >
              <option value="">Best voice for the language</option>
              {tts.voices
                .filter((v) => v.lang.slice(0, 2) === settings.lang.slice(0, 2))
                .map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name}
                  </option>
                ))}
              <option value="off">No voice, captions only</option>
            </Select>
          </Field>
          <SegmentedControl
            label="Speaking speed"
            value={String(settings.rate)}
            onValueChange={(v) => set({ rate: Number(v) })}
            options={["0.75", "1", "1.25", "1.5"].map((v) => ({
              value: v,
              label: `${v}×`,
            }))}
          />
          <Switch
            label="Keep the transcript after the call"
            checked={settings.keepTranscript}
            onCheckedChange={(c) => set({ keepTranscript: c })}
          />
          <p className="va-muted">
            The microphone is used only while a call or recording is on, and a
            red “Microphone on” label shows whenever it is. Recordings are
            stored in this browser only; clear them from Recordings.
          </p>
          <Button variant="primary" onClick={() => setOpen(false)}>
            Done
          </Button>
        </div>
      </Sheet>
      <Toaster />
    </div>
  );
}
