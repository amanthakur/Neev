"use client";

// Voice components: the agent's orb, waveforms, a recorder card, a voice-note player, and a
// push-to-talk button. Built on the hooks in lib/voice.ts.
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode, type CSSProperties } from "react";
import { cx } from "../lib/cx.ts";
import { label, useLabels, type LabelText } from "../lib/labels.tsx";
import { Icon } from "../lib/icons.tsx";
import { useReducedMotion } from "../lib/hooks.ts";
import { formatClock, getPeaks, readLevel, useRecorder, type Recording } from "../lib/voice.ts";
import { NeevCharacterArt, type NeevCharacterKind } from "../components/brand.tsx";
import { Button } from "../components/button.tsx";

/* ---------- VoiceOrb ---------- */

export type VoiceState = "idle" | "listening" | "thinking" | "speaking" | "muted" | "off";

const STATE_TEXT: Record<VoiceState, LabelText> = {
  idle: label("Ready"),
  listening: label("Listening"),
  thinking: label("Thinking"),
  speaking: label("Speaking"),
  muted: label("Muted"),
  off: label("Not connected"),
};

export type VoiceOrbProps = {
  state: VoiceState;
  /** The live microphone, so the orb leans toward your voice while listening. */
  analyser?: AnalyserNode | null;
  /** A level from 0 to 1 to follow instead, such as the agent's own voice while speaking. */
  level?: number;
  size?: "sm" | "md" | "lg" | "xl";
  /** Which of the four characters it is. */
  kind?: NeevCharacterKind;
  /** The agent's name, read out with its state: "Neev, listening". */
  name?: string;
  /** Show the state in words under the orb. Always on with reduced motion. */
  showLabel?: boolean;
  className?: string;
};

/** The agent's presence in a voice conversation: Neev, with arches that light up with the sound. While
 *  it speaks the door opens like a mouth, so the picture is also a level meter. The name is kept from the earlier, round version. */
export function VoiceOrb({ state, analyser, level, size = "lg", kind = "round", name: nameProp, showLabel = false, className }: VoiceOrbProps) {
  const tr = useLabels();
  const name = nameProp === undefined ? tr("Agent") : nameProp;
  const el = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  // Write the level straight to a CSS variable each frame: no re-renders.
  useEffect(() => {
    const node = el.current;
    if (!node || reduced) return;
    let raf = 0;
    let smooth = 0;
    const buf = analyser ? new Uint8Array(analyser.fftSize) : undefined;
    const t0 = performance.now();
    const frame = (t: number) => {
      let target = 0;
      if (state === "listening" && analyser && buf) target = readLevel(analyser, buf);
      else if (level !== undefined) target = level;
      // A gentle speech-like rhythm when speaking without a real level to follow.
      else if (state === "speaking") target = 0.35 + 0.25 * Math.sin((t - t0) / 110) * Math.sin((t - t0) / 370);
      smooth += (target - smooth) * 0.25;
      node.style.setProperty("--lvl", smooth.toFixed(3));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [analyser, level, state, reduced]);

  return (
    <div className={cx("nv-orb", className)} data-state={state} data-size={size} data-reduced={reduced || undefined}>
      <div ref={el} className="nv-orb__body" role="img" aria-label={`${name}, ${tr(STATE_TEXT[state]).toLowerCase()}`}>
        <svg viewBox="0 0 360 250" aria-hidden="true">
          {[1, 2, 3, 4].map((n) => {
            const r = 62 + n * 24;
            return <path key={n} className="nv-orb__arch" style={{ "--n": n } as CSSProperties} d={`M${180 - r} 250V178a${r} ${r} 0 0 1 ${r * 2} 0V250`} />;
          })}
          <g transform="translate(180 250)">
            <NeevCharacterArt kind={kind} mood={state === "muted" || state === "off" ? "asleep" : "calm"} />
          </g>
        </svg>
      </div>
      {(showLabel || reduced) && (
        <p className="nv-orb__label" aria-hidden="true">
          {tr(STATE_TEXT[state])}
        </p>
      )}
    </div>
  );
}

/* ---------- Waveform ---------- */

export type WaveformProps = {
  /** Live mode: draws the microphone's level as it happens. */
  analyser?: AnalyserNode | null;
  /** Playback mode: the recording's peaks, from 0 to 1 (see getPeaks). */
  peaks?: number[];
  /** How much has played, from 0 to 1. */
  progress?: number;
  /** Seconds, so the scrubber can say "0:12 of 0:40". */
  duration?: number;
  /** Makes it a scrubber: click, drag or use the arrow keys to move through the recording. */
  onSeek?: (fraction: number) => void;
  /** Number of bars. */
  bars?: number;
  label?: string;
  className?: string;
};

export function Waveform({ analyser, peaks, progress = 0, duration = 0, onSeek, bars = 48, label: labelProp, className }: WaveformProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Recording") : labelProp;
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  // Live: a scrolling history of levels, drawn on a canvas.
  useEffect(() => {
    const c = canvas.current;
    if (!c || !analyser) return;
    const g = c.getContext("2d");
    if (!g) return;
    const buf = new Uint8Array(analyser.fftSize);
    const hist: number[] = Array(bars).fill(0);
    let raf = 0;
    let last = 0;
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (t - last < (reduced ? 250 : 50)) return;
      last = t;
      hist.push(readLevel(analyser, buf));
      hist.shift();
      const dpr = window.devicePixelRatio || 1;
      const w = c.clientWidth;
      const h = c.clientHeight;
      if (c.width !== w * dpr) {
        c.width = w * dpr;
        c.height = h * dpr;
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.fillStyle = getComputedStyle(c).color;
      const gap = 2;
      const bw = Math.max(1, (w - gap * (bars - 1)) / bars);
      hist.forEach((v, i) => {
        const bh = Math.max(2, v * h);
        g.beginPath();
        g.roundRect(i * (bw + gap), (h - bh) / 2, bw, bh, bw / 2);
        g.fill();
      });
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [analyser, bars, reduced]);

  if (analyser) return <canvas ref={canvas} className={cx("nv-wave", "nv-wave--live", className)} role="img" aria-label={tr("Live sound level")} />;

  const list = peaks?.length ? peaks : Array(bars).fill(0.15);
  const seek = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onSeek?.(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05, PageUp: 0.2, PageDown: -0.2 }[e.key];
    if (e.key === "Home") onSeek?.(0);
    else if (e.key === "End") onSeek?.(1);
    else if (step !== undefined) onSeek?.(Math.min(1, Math.max(0, progress + step)));
    else return;
    e.preventDefault();
  };
  const body = list.map((p, i) => (
    <span key={i} className="nv-wave__bar" data-played={i / list.length < progress || undefined} style={{ height: `${Math.max(8, p * 100)}%` }} />
  ));
  if (!onSeek)
    return (
      <div className={cx("nv-wave", className)} role="img" aria-label={label}>
        {body}
      </div>
    );
  return (
    <div
      className={cx("nv-wave", "nv-wave--seek", className)}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(progress * duration)}
      aria-valuetext={tr("{progress} of {duration}", { progress: formatClock(progress * duration), duration: formatClock(duration) })}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        seek(e);
      }}
      onPointerMove={(e) => e.buttons && seek(e)}
      onKeyDown={key}
    >
      {body}
    </div>
  );
}

/* ---------- AudioMessage ---------- */

export type AudioMessageProps = {
  /** The audio's address, such as a recording's url. */
  src: string;
  /** Seconds. Read from the audio if not given. */
  duration?: number;
  /** Loudness peaks. Worked out from the audio if not given. */
  peaks?: number[];
  /** What was said, shown when people ask for it. */
  transcript?: string;
  /** Who sent it; changes the colours. */
  from?: "you" | "agent";
  label?: string;
  className?: string;
};

const SPEEDS = [1, 1.5, 2];

/** A voice note: play and pause, scrub, change speed, and read what was said. */
export function AudioMessage({ src, duration: given, peaks: givenPeaks, transcript, from = "you", label: labelProp, className }: AudioMessageProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Voice message") : labelProp;
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(given ?? 0);
  const [speed, setSpeed] = useState(1);
  const [peaks, setPeaks] = useState<number[] | undefined>(givenPeaks);
  const [showText, setShowText] = useState(false);
  const textId = useId();

  useEffect(() => {
    if (givenPeaks || !src) return;
    let gone = false;
    fetch(src)
      .then((r) => r.blob())
      .then((b) => getPeaks(b, 40))
      .then((p) => !gone && setPeaks(p))
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, [src, givenPeaks]);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) void a.play();
    else a.pause();
  };
  const seek = (f: number) => {
    const a = audio.current;
    if (!a || !duration) return;
    a.currentTime = f * duration;
    setTime(a.currentTime);
  };
  const nextSpeed = () => {
    const s = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    setSpeed(s);
    if (audio.current) audio.current.playbackRate = s;
  };

  return (
    <div className={cx("nv-audio", className)} data-from={from} role="group" aria-label={label}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setTime(0);
        }}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (!given && Number.isFinite(d)) setDuration(d);
        }}
      />
      <div className="nv-audio__row">
        <button type="button" className="nv-audio__play" aria-label={playing ? tr("Pause") : tr("Play")} onClick={toggle}>
          <Icon name={playing ? "pause" : "play"} />
        </button>
        <Waveform peaks={peaks} progress={duration ? time / duration : 0} duration={duration} onSeek={seek} label={tr("Position")} bars={40} />
        <span className="nv-audio__time">{formatClock(playing || time ? time : duration)}</span>
        <button type="button" className="nv-audio__speed" aria-label={tr("Speed {speed} times. Change speed", { speed })} onClick={nextSpeed}>
          {speed}×
        </button>
      </div>
      {transcript && (
        <>
          <button type="button" className="nv-audio__more" aria-expanded={showText} aria-controls={textId} onClick={() => setShowText(!showText)}>
            {showText ? tr("Hide transcript") : tr("Show transcript")}
          </button>
          <p id={textId} className="nv-audio__text" hidden={!showText}>
            {transcript}
          </p>
        </>
      )}
    </div>
  );
}

/* ---------- VoiceRecorder ---------- */

export type VoiceRecorderProps = {
  /** Called with the recording when someone keeps it. */
  onSave: (recording: Recording) => void;
  /** Stops by itself after this many seconds. */
  maxSeconds?: number;
  title?: ReactNode;
  saveLabel?: string;
  className?: string;
};

/** Record, pause, stop, listen back, then keep or discard. */
export function VoiceRecorder({ onSave, maxSeconds = 120, title: titleProp, saveLabel: saveLabelProp, className }: VoiceRecorderProps) {
  const tr = useLabels();
  const title = titleProp === undefined ? tr("Voice note") : titleProp;
  const saveLabel = saveLabelProp === undefined ? tr("Keep recording") : saveLabelProp;
  const rec = useRecorder({ maxSeconds });
  const { state, elapsed, recording, mic } = rec;
  const live = state === "recording" || state === "paused";
  return (
    <section className={cx("nv-recorder", className)} data-state={state} aria-label={typeof title === "string" ? title : tr("Recorder")}>
      <header className="nv-recorder__head">
        <strong>{title}</strong>
        <span className="nv-recorder__status" role="status">
          {state === "recording" && (
            <>
              <span className="nv-recorder__dot" aria-hidden="true" />
              {tr("Recording")}
            </>
          )}
          {state === "paused" && tr("Paused")}
          {state === "stopped" && tr("Ready to keep")}
          {state === "idle" && (mic.status === "asking" ? tr("Waiting for microphone…") : tr("Up to {time}", { time: formatClock(maxSeconds) }))}
        </span>
      </header>

      {live && (
        <div className="nv-recorder__live">
          <Waveform analyser={state === "recording" ? mic.analyser : null} />
          <span className="nv-recorder__time">
            {formatClock(elapsed)} <span>/ {formatClock(maxSeconds)}</span>
          </span>
        </div>
      )}
      {state === "stopped" && recording && <AudioMessage src={recording.url} duration={recording.duration} label={tr("Your recording")} />}
      {mic.error && (
        <p className="nv-recorder__error" role="alert">
          {mic.error}
        </p>
      )}
      {!rec.supported && <p className="nv-recorder__error">{tr("This browser can’t record audio. Try a recent Chrome, Edge, Safari or Firefox.")}</p>}

      <div className="nv-recorder__actions">
        {state === "idle" && (
          <Button icon="mic" variant="primary" onClick={() => void rec.start()} disabled={!rec.supported || mic.status === "asking"}>
            {tr("Record")}
          </Button>
        )}
        {state === "recording" && (
          <Button icon="pause" onClick={rec.pause}>
            {tr("Pause")}
          </Button>
        )}
        {state === "paused" && (
          <Button icon="mic" onClick={rec.resume}>
            {tr("Resume")}
          </Button>
        )}
        {live && (
          <Button icon="stop" variant="primary" onClick={rec.stop}>
            {tr("Stop")}
          </Button>
        )}
        {state === "stopped" && recording && (
          <>
            <Button variant="primary" icon="check" onClick={() => (onSave(recording), rec.discard())}>
              {saveLabel}
            </Button>
            <Button variant="ghost" icon="trash" onClick={rec.discard}>
              {tr("Discard")}
            </Button>
          </>
        )}
      </div>
    </section>
  );
}

/* ---------- PushToTalk ---------- */

export type PushToTalkProps = {
  onStart: () => void;
  onEnd: () => void;
  /** Whether it's on now. Controlled by you. */
  active: boolean;
  disabled?: boolean;
  label?: string;
  className?: string;
};

/** Hold to talk, by pointer or by holding Space. A quick tap toggles it instead, for anyone who
 *  can't hold a button down. */
export function PushToTalk({ onStart, onEnd, active, disabled, label: labelProp, className }: PushToTalkProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Hold to talk") : labelProp;
  const pressedAt = useRef(0);
  const held = useRef(false);
  const begin = () => {
    if (disabled) return;
    if (active) {
      onEnd();
      held.current = false;
      return;
    }
    pressedAt.current = performance.now();
    held.current = true;
    onStart();
  };
  const finish = () => {
    if (!held.current) return;
    held.current = false;
    // A quick tap leaves it on (toggle); a real hold ends when released.
    if (performance.now() - pressedAt.current > 300) onEnd();
  };
  return (
    <button
      type="button"
      className={cx("nv-ptt", className)}
      data-active={active || undefined}
      aria-pressed={active}
      disabled={disabled}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        begin();
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          finish();
        }
      }}
      onClick={(e) => e.preventDefault()}
    >
      <Icon name="mic" />
      <span>{active ? tr("Listening… release to send") : label}</span>
    </button>
  );
}
