"use client";

import { WorkIndicator } from "./work.tsx";
import { useEffect, useId, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { label, useLabels } from "../lib/labels.tsx";
import { useHeightMotion } from "../lib/motion.ts";
import { Icon } from "../lib/icons.tsx";
import { NeevCharacter } from "../components/character.tsx";
import { NEEV_CHARACTERS, type NeevCharacterKind, type NeevMood } from "../components/brand.tsx";
import { Button } from "../components/button.tsx";
import { Input, Select, Textarea } from "../components/field.tsx";
import { Switch } from "../components/choice.tsx";
import { SegmentedControl } from "../components/choosers.tsx";
import { ProgressBar } from "../components/progress.tsx";

/* ---------- Agent avatar ---------- */

export const AGENT_SHAPES = ["round", "pointed", "cusped", "stepped", "pebble", "petal", "bloom", "square", "spark", "cloud", "leaf", "gem", "moon"] as const;
export const AGENT_EXPRESSIONS = ["calm", "happy", "curious", "focused", "sleepy", "surprised"] as const;
export const AGENT_COLORS = ["own", "indigo", "rose", "sky", "jade", "amber", "slate"] as const;
export type AgentShape = (typeof AGENT_SHAPES)[number];
export type AgentExpression = (typeof AGENT_EXPRESSIONS)[number];
export type AgentColor = (typeof AGENT_COLORS)[number];

// Each shape is a radius around the centre, by angle. Drawn as a closed path of 96 points.
const RADIUS: Record<Exclude<AgentShape, NeevCharacterKind>, (t: number) => number> = {
  pebble: (t) => 1 + 0.05 * Math.cos(3 * t) + 0.03 * Math.sin(2 * t),
  petal: (t) => 1 + 0.1 * Math.cos(6 * t),
  bloom: (t) => 0.93 + 0.1 * Math.abs(Math.cos(2.5 * t)),
  square: (t) => 1 / Math.pow(Math.pow(Math.abs(Math.cos(t)), 5) + Math.pow(Math.abs(Math.sin(t)), 5), 1 / 5) * 0.9,
  spark: (t) => 0.9 + 0.14 * Math.pow(Math.abs(Math.cos(2 * t)), 3),
  cloud: (t) => 1 + 0.07 * Math.abs(Math.sin(4 * t)),
  leaf: (t) => 0.82 + 0.2 * Math.abs(Math.cos(t - Math.PI / 4)),
  gem: (t) => 1 / Math.pow(Math.pow(Math.abs(Math.cos(t)), 1.6) + Math.pow(Math.abs(Math.sin(t)), 1.6), 1 / 1.6) * 0.9,
  moon: (t) => 1 + 0.06 * Math.cos(t + 0.6),
};

function shapePath(shape: keyof typeof RADIUS, r = 40, cx = 50, cy = 52) {
  const f = RADIUS[shape];
  const pts = Array.from({ length: 96 }, (_, i) => {
    const t = (i / 96) * Math.PI * 2;
    const k = f(t) * r;
    return `${(cx + Math.cos(t) * k).toFixed(2)} ${(cy + Math.sin(t) * k).toFixed(2)}`;
  });
  return `M${pts.join("L")}Z`;
}

const FACE: Record<AgentExpression, { eyes: ReactNode; mouth: string }> = {
  calm: { eyes: <><ellipse cx="38" cy="48" rx="4" ry="5.5" /><ellipse cx="62" cy="48" rx="4" ry="5.5" /></>, mouth: "M42 64 Q50 69 58 64" },
  happy: { eyes: <><path d="M33 50 Q38 43 43 50" /><path d="M57 50 Q62 43 67 50" /></>, mouth: "M39 62 Q50 74 61 62" },
  curious: { eyes: <><ellipse cx="38" cy="48" rx="4" ry="5.5" /><ellipse cx="62" cy="47" rx="5.5" ry="7" /></>, mouth: "M46 65 Q50 68 54 65" },
  focused: { eyes: <><rect x="33" y="46" width="10" height="4" rx="2" /><rect x="57" y="46" width="10" height="4" rx="2" /></>, mouth: "M43 65 L57 65" },
  sleepy: { eyes: <><path d="M33 49 Q38 53 43 49" /><path d="M57 49 Q62 53 67 49" /></>, mouth: "M46 65 Q50 67 54 65" },
  surprised: { eyes: <><circle cx="38" cy="47" r="6" /><circle cx="62" cy="47" r="6" /></>, mouth: "M50 61 a4 5 0 1 0 0.01 0" },
};

/** How an agent's expression looks on one of Neev's characters. */
const MOOD: Record<AgentExpression, NeevMood> = { calm: "calm", happy: "happy", curious: "calm", focused: "focused", sleepy: "asleep", surprised: "surprised" };
const isCharacter = (shape: AgentShape): shape is NeevCharacterKind => (NEEV_CHARACTERS as readonly string[]).includes(shape);

const SIZES = { xs: 24, sm: 32, md: 48, lg: 72, xl: 112 };

export type AgentAvatarProps = {
  name: string;
  /** One of Neev's four characters, or a soft paper shape. */
  shape?: AgentShape;
  expression?: AgentExpression;
  /** "own" keeps the character's own colours. */
  color?: AgentColor;
  size?: keyof typeof SIZES;
  /** thinking looks up and sways; speaking moves the mouth. Both stay still with reduced motion. */
  state?: "idle" | "thinking" | "speaking";
  /** Hide from screen readers when the name is already next to it. */
  decorative?: boolean;
  className?: string;
};

/** A drawn face for an AI agent: one of Neev's four characters, or a soft paper shape, with eyes that blink hello.
 *  Give each agent its own shape and colour, so people tell them apart without reading. */
export function AgentAvatar({ name, shape = "round", expression = "calm", color = "own", size = "md", state = "idle", decorative, className }: AgentAvatarProps) {
  const tr = useLabels();
  const id = useId();
  const face = FACE[expression];
  // A stable offset per name, so a row of agents doesn't blink in step.
  const delay = [...name].reduce((t, c) => t + c.charCodeAt(0), 0) % 25;
  return (
    <span
      className={cx("nv-agent-avatar", className)}
      data-color={color}
      data-state={state}
      style={{ "--size": `${SIZES[size]}px`, "--blink-delay": `${delay / 10}s` } as CSSProperties}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : `${name}${state === "thinking" ? tr(", thinking") : state === "speaking" ? tr(", speaking") : ""}`}
      aria-hidden={decorative || undefined}
    >
      {isCharacter(shape) ? (
        <NeevCharacter kind={shape} mood={MOOD[expression]} look={expression === "curious" ? "right" : "ahead"} state={state} size={SIZES[size]} color={color === "own" ? undefined : "var(--paper)"} />
      ) : (
      <svg viewBox="0 0 100 100">
        <defs>
          <clipPath id={`${id}-clip`}>
            <path d={shapePath(shape)} />
          </clipPath>
        </defs>
        <g className="nv-agent-avatar__body">
          <path d={shapePath(shape)} className="nv-agent-avatar__paper" />
          <g clipPath={`url(#${id}-clip)`}>
            <path d="M0 70 C 30 58, 70 96, 100 70 L100 100 L0 100 Z" className="nv-agent-avatar__fold" />
          </g>
          <g className="nv-agent-avatar__face">
            <g className="nv-agent-avatar__eyes">{face.eyes}</g>
            <path d={face.mouth} className="nv-agent-avatar__mouth" />
          </g>
        </g>
      </svg>
      )}
    </span>
  );
}

export type AgentAvatarGroupProps = {
  agents: Pick<AgentAvatarProps, "name" | "shape" | "expression" | "color" | "state">[];
  /** Shown before “+3”. */
  max?: number;
  size?: AgentAvatarProps["size"];
  className?: string;
};

/** Overlapping agent faces for a group chat or a team of agents. */
export function AgentAvatarGroup({ agents, max = 4, size = "sm", className }: AgentAvatarGroupProps) {
  const shown = agents.slice(0, max);
  const extra = agents.length - shown.length;
  return (
    <span className={cx("nv-agent-avatar-group", className)} role="img" aria-label={agents.map((a) => a.name).join(", ")}>
      {shown.map((a) => (
        <AgentAvatar key={a.name} {...a} size={size} decorative />
      ))}
      {extra > 0 && (
        <span className="nv-agent-avatar-group__more" aria-hidden="true">
          +{extra}
        </span>
      )}
    </span>
  );
}

/* ---------- Agent creator ---------- */

export type AgentProfile = {
  name: string;
  /** A short role under the name: “Cloud engineer”. */
  label: string;
  description: string;
  shape: AgentShape;
  expression: AgentExpression;
  color: AgentColor;
  /** A language code, or "auto". */
  language: string;
  /** A voice name from the browser, "system" or "off". */
  voice: string;
  speed: number;
  notify: boolean;
};

export type AgentCreatorProps = {
  agent: AgentProfile;
  /** Called with the whole profile after every change. Save it yourself. */
  onChange: (agent: AgentProfile) => void;
  /** Shows a close button. */
  onClose?: () => void;
  title?: string;
  /** Language options as [code, name]. */
  languages?: [string, string][];
  /** The faces to choose from. Neev's four characters by default. */
  shapes?: readonly AgentShape[];
  /** Drop the header and edge, for a drawer or dialog that has its own title. */
  bare?: boolean;
  /** Play the sample with your own voice service instead of the browser's voices.
   *  Resolve when it finishes; stop playing when the signal aborts. */
  onPreview?: (request: { agent: AgentProfile; text: string; lang: string; signal: AbortSignal }) => Promise<void> | void;
  className?: string;
};

const LANGUAGES: [string, string][] = [
  ["auto", label("Detect from the chat")],
  ["en", "English"],
  ["hi", "Hindi"],
  ["es", "Spanish"],
  ["fr", "French"],
  ["de", "German"],
  ["ja", "Japanese"],
];
const SPEEDS = ["0.75", "1", "1.25", "1.5"];

type VoiceInfo = { name: string; lang: string };
type VoiceStatus = "unsupported" | "loading" | "ready" | "none";

/** The browser's voices. Some browsers fill the list late, and some have none at all. */
function useVoices(): { voices: VoiceInfo[]; status: VoiceStatus } {
  const [state, setState] = useState<{ voices: VoiceInfo[]; status: VoiceStatus }>({ voices: [], status: "loading" });
  useEffect(() => {
    if (typeof speechSynthesis === "undefined") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState({ voices: [], status: "unsupported" });
      return;
    }
    const read = () => {
      const seen = new Set<string>();
      const voices = speechSynthesis
        .getVoices()
        .filter((v) => !seen.has(v.name) && seen.add(v.name))
        .map((v) => ({ name: v.name, lang: v.lang }));
      if (voices.length) setState({ voices, status: "ready" });
    };
    read();
    speechSynthesis.addEventListener("voiceschanged", read);
    // Give the browser a moment to load its voices before saying there are none.
    const t = setTimeout(() => setState((s) => (s.voices.length ? s : { voices: [], status: "none" })), 2000);
    return () => {
      clearTimeout(t);
      speechSynthesis.removeEventListener("voiceschanged", read);
    };
  }, []);
  return state;
}

const SAMPLES: Record<string, (name: string) => string> = {
  en: (n) => `Hi, I'm ${n}. Ask me anything and I'll get started.`,
  hi: (n) => `नमस्ते, मैं ${n} हूँ। बताइए, मैं क्या करूँ?`,
  es: (n) => `Hola, soy ${n}. Dime qué necesitas y empiezo.`,
  fr: (n) => `Bonjour, je suis ${n}. Dites-moi ce dont vous avez besoin.`,
  de: (n) => `Hallo, ich bin ${n}. Sag mir, was du brauchst.`,
  ja: (n) => `こんにちは、${n}です。何をしましょうか。`,
};
const matches = (v: VoiceInfo, code: string) => v.lang.toLowerCase().split(/[-_]/)[0] === code;

/** An agent's identity: face, name, role, language, voice and how it tells you a reply is ready.
 *  Fills the height of its parent, so it fits a side panel, a drawer or a dialog. */
const noSubscribe = () => () => {};
const hasSpeech = () => "speechSynthesis" in window;
const noSpeech = () => false;

export function AgentCreator({ agent, onChange, onClose, title: titleProp, languages = LANGUAGES, shapes = NEEV_CHARACTERS, bare, onPreview, className }: AgentCreatorProps) {
  const tr = useLabels();
  const title = titleProp === undefined ? tr("Agent") : titleProp;
  const id = useId();
  const { voices, status } = useVoices();
  const [playing, setPlaying] = useState(false);
  const [abort, setAbort] = useState<AbortController | null>(null);
  const set = <K extends keyof AgentProfile>(key: K, value: AgentProfile[K]) => onChange({ ...agent, [key]: value });
  const browserSpeech = useSyncExternalStore(noSubscribe, hasSpeech, noSpeech);

  const lang = agent.language === "auto" ? "en" : agent.language;
  const langName = languages.find(([c]) => c === lang)?.[1] ?? lang;
  const fitting = voices.filter((v) => matches(v, lang));
  const others = voices.filter((v) => !matches(v, lang));
  const chosen = voices.find((v) => v.name === agent.voice);
  const usesBrowser = !onPreview;
  const canPlay = agent.voice !== "off" && (onPreview ? true : browserSpeech && status === "ready");
  const text = (SAMPLES[lang] ?? SAMPLES.en)(agent.name || tr("your agent"));

  // Stop speaking if the panel closes mid-sample.
  useEffect(() => () => {
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  }, []);

  const stop = () => {
    abort?.abort();
    if (usesBrowser && typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    setPlaying(false);
  };
  const preview = async () => {
    if (!canPlay) return;
    if (onPreview) {
      const ctrl = new AbortController();
      setAbort(ctrl);
      setPlaying(true);
      try {
        await onPreview({ agent, text, lang, signal: ctrl.signal });
      } finally {
        setPlaying(false);
      }
      return;
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = agent.speed;
    const all = speechSynthesis.getVoices();
    // The chosen voice, or else the first one for the agent's language.
    const v = all.find((x) => x.name === agent.voice) ?? all.find((x) => matches({ name: x.name, lang: x.lang }, lang));
    if (v) u.voice = v;
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
    setPlaying(true);
    speechSynthesis.speak(u);
  };

  const voiceHelp =
    agent.voice === "off"
      ? tr("Replies are shown as text only.")
      : onPreview
        ? undefined
        : !browserSpeech || status === "unsupported"
          ? tr("This browser can't read text aloud. Replies are shown as text.")
          : status === "loading"
            ? tr("Loading the voices on this device…")
            : status === "none"
              ? tr("This device has no voices installed. Add one in its speech settings, or choose No voice.")
              : chosen && !matches(chosen, lang)
                ? tr("{name} isn't a {language} voice, so it may sound wrong.", { name: chosen.name, language: langName })
                : !fitting.length
                  ? tr("This device has no {language} voice, so the sample uses another one.", { language: langName })
                  : undefined;

  const swatches = <T extends string>(key: "shape" | "expression" | "color", options: readonly T[], label: string, render: (o: T) => ReactNode) => (
    <fieldset className="nv-agent-creator__pick" data-kind={key}>
      <legend>{label}</legend>
      <div className="nv-agent-creator__options">
        {options.map((o) => (
          <label key={o} className="nv-agent-creator__option" title={o[0].toUpperCase() + o.slice(1)}>
            <input type="radio" name={`${id}-${key}`} value={o} checked={agent[key] === o} onChange={() => set(key, o as never)} className="nv-sr-only" />
            {render(o)}
            <span className="nv-sr-only">{o[0].toUpperCase() + o.slice(1)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <section className={cx("nv-agent-creator", className)} aria-labelledby={bare ? undefined : `${id}-title`} aria-label={bare ? title : undefined} data-bare={bare || undefined}>
      <header className="nv-agent-creator__head" hidden={bare}>
        <h2 id={`${id}-title`}>{title}</h2>
        {onClose && <Button size="icon-sm" variant="ghost" icon="close" aria-label={tr("Close")} onClick={onClose} />}
      </header>
      <div className="nv-agent-creator__body">
        <div className="nv-agent-creator__hero">
          <AgentAvatar name={agent.name || tr("New agent")} shape={agent.shape} expression={agent.expression} color={agent.color} size="xl" state={playing ? "speaking" : "idle"} />
          <p className="nv-agent-creator__name">{agent.name || tr("New agent")}</p>
          {agent.label && <p className="nv-agent-creator__label">{agent.label}</p>}
        </div>
        {swatches("shape", shapes.includes(agent.shape) ? shapes : [agent.shape, ...shapes], tr("Character"), (o) => <AgentAvatar name={o} shape={o} expression={agent.expression} color={agent.color} size="sm" decorative />)}
        {swatches("expression", AGENT_EXPRESSIONS, tr("Expression"), (o) => <AgentAvatar name={o} shape={agent.shape} expression={o} color={agent.color} size="sm" decorative />)}
        {swatches("color", AGENT_COLORS, tr("Colour"), (o) => <span className="nv-agent-creator__dot" data-color={o} data-kind={agent.shape} aria-hidden="true" />)}

        <div className="nv-agent-creator__fields">
          <label className="nv-agent-creator__field">
            <span>{tr("Name")}</span>
            <Input value={agent.name} onChange={(e) => set("name", e.target.value)} maxLength={40} />
          </label>
          <label className="nv-agent-creator__field">
            <span>{tr("Role")}</span>
            <Input value={agent.label} onChange={(e) => set("label", e.target.value)} placeholder={tr("Cloud engineer")} maxLength={40} />
          </label>
          <label className="nv-agent-creator__field">
            <span>{tr("What it helps with")}</span>
            <Textarea rows={3} value={agent.description} onChange={(e) => set("description", e.target.value)} maxLength={280} />
          </label>
          <label className="nv-agent-creator__field">
            <span>{tr("Language")}</span>
            <Select value={agent.language} onChange={(e) => set("language", e.target.value)}>
              {languages.map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </Select>
          </label>
          <div className="nv-agent-creator__field">
            <label htmlFor={`${id}-voice`}>{tr("Voice")}</label>
            <div className="nv-agent-creator__voice">
              <Select id={`${id}-voice`} value={agent.voice} onChange={(e) => set("voice", e.target.value)} aria-describedby={voiceHelp ? `${id}-voice-help` : undefined}>
                <option value="system">{fitting.length ? tr("Best {language} voice", { language: langName }) : tr("Device default")}</option>
                {usesBrowser && fitting.length > 0 && (
                  <optgroup label={tr("{language} voices", { language: langName })}>
                    {fitting.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name}
                      </option>
                    ))}
                  </optgroup>
                )}
                {usesBrowser && others.length > 0 && (
                  <optgroup label={tr("Other voices")}>
                    {others.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name}
                      </option>
                    ))}
                  </optgroup>
                )}
                <option value="off">{tr("No voice")}</option>
              </Select>
              <Button icon={playing ? "stop" : "play"} disabled={!playing && !canPlay} onClick={playing ? stop : preview}>
                {playing ? tr("Stop") : tr("Play sample")}
              </Button>
            </div>
            {voiceHelp && (
              <p id={`${id}-voice-help`} className="nv-agent-creator__help" role="status">
                {voiceHelp}
              </p>
            )}
          </div>
          <div className="nv-agent-creator__field">
            <span aria-hidden="true">{tr("Speaking speed")}</span>
            <SegmentedControl label={tr("Speaking speed")} fullWidth value={String(agent.speed)} onValueChange={(v) => set("speed", Number(v))} options={SPEEDS.map((v) => ({ value: v, label: `${v}×` }))} />
          </div>
          <Switch label={tr("Tell me when a reply is ready")} checked={agent.notify} onCheckedChange={(v) => set("notify", v)} />
        </div>
      </div>
    </section>
  );
}

/* ---------- Agent limits card ---------- */

export type ContextSegment = { label: string; tokens: number; color?: string; /** Listed but not loaded yet: left out of the bar and the total. */ deferred?: boolean };
export type ContextGroup = { label: string; items: { label: string; tokens: number }[] };
export type PlanLimit = { label: string; /** From 0 to 1. */ used: number; resets?: string };

export type AgentLimitsCardProps = {
  context: { max: number; segments: ContextSegment[]; groups?: ContextGroup[] };
  /** The plan's name: “Team (5×)”. */
  plan?: string;
  planHref?: string;
  limits?: PlanLimit[];
  defaultExpanded?: boolean;
  onExpandedChange?: (open: boolean) => void;
  /** Tokens as text. Defaults to “820k”, “1M”. */
  format?: (tokens: number) => string;
  className?: string;
};

export const formatTokens = (n: number) =>
  n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(n % 1_000_000 ? 1 : 0)}M` : n >= 1000 ? `${+(n / 1000).toFixed(n % 1000 && n < 100_000 ? 1 : 0)}k` : String(n);

const tint = (i: number) => `color-mix(in srgb, var(--nv-accent) ${100 - i * 13}%, var(--nv-surface))`;

/** How full an agent's memory for this chat is, what fills it, and how much of the plan is left.
 *  Opens to a breakdown; the bar keeps its colours so the two read together. */
export function AgentLimitsCard({ context, plan, planHref, limits = [], defaultExpanded = false, onExpandedChange, format = formatTokens, className }: AgentLimitsCardProps) {
  const tr = useLabels();
  const id = useId();
  const [open, setOpen] = useState(defaultExpanded);
  const [groups, setGroups] = useState<Record<string, boolean>>({});
  const live = context.segments.filter((s) => !s.deferred);
  const used = live.reduce((t, s) => t + s.tokens, 0);
  const free = Math.max(0, context.max - used);
  const pct = (n: number) => `${((n / context.max) * 100).toFixed(1)}%`;
  const toggle = () => {
    setOpen(!open);
    onExpandedChange?.(!open);
  };
  const fold = useHeightMotion<HTMLDivElement>(open);
  return (
    <section ref={fold} className={cx("nv-limits", className)} aria-labelledby={`${id}-title`}>
      <button type="button" className="nv-limits__head" aria-expanded={open} aria-controls={`${id}-detail`} onClick={toggle}>
        <span id={`${id}-title`} className="nv-limits__title">
          {tr("Context window")}
        </span>
        <span className="nv-limits__figure">
          {format(used)} {tr("of")} {format(context.max)} ({Math.round((used / context.max) * 100)}%)
        </span>
        <Icon name="chevron-down" className="nv-limits__chev" />
      </button>
      <div
        className="nv-limits__bar"
        role="img"
        aria-label={tr("{label}, free {free}", { label: live.map((s) => `${s.label} ${format(s.tokens)}`).join(", "), free: format(free) })}
      >
        {live.map((s, i) => (
          <span key={s.label} style={{ width: pct(s.tokens), background: s.color ?? tint(i) }} />
        ))}
      </div>
      <div id={`${id}-detail`} hidden={!open} className="nv-limits__detail">
        <ul className="nv-limits__rows">
          {live.map((s, i) => (
            <li key={s.label}>
              <span className="nv-limits__swatch" style={{ background: s.color ?? tint(i) }} aria-hidden="true" />
              <span className="nv-limits__label">{s.label}</span>
              <span className="nv-limits__tokens">{format(s.tokens)}</span>
              <span className="nv-limits__pct">{pct(s.tokens)}</span>
            </li>
          ))}
          <li data-free="">
            <span className="nv-limits__swatch" aria-hidden="true" />
            <span className="nv-limits__label">{tr("Free space")}</span>
            <span className="nv-limits__tokens">{format(free)}</span>
            <span className="nv-limits__pct">{pct(free)}</span>
          </li>
          {context.segments
            .filter((s) => s.deferred)
            .map((s) => (
              <li key={s.label} data-deferred="">
                <span className="nv-limits__swatch" aria-hidden="true" />
                <span className="nv-limits__label">
                  {s.label} <span className="nv-limits__note">{tr("loads when used")}</span>
                </span>
                <span className="nv-limits__tokens">{format(s.tokens)}</span>
                <span className="nv-limits__pct" aria-label={tr("not counted")}>
                  –
                </span>
              </li>
            ))}
        </ul>
        {context.groups?.map((g) => {
          const total = g.items.reduce((t, x) => t + x.tokens, 0);
          const on = !!groups[g.label];
          return (
            <div key={g.label} className="nv-limits__group">
              <button type="button" aria-expanded={on} aria-controls={`${id}-${g.label}`} onClick={() => setGroups({ ...groups, [g.label]: !on })}>
                <Icon name="chevron-right" className="nv-limits__chev" />
                <span className="nv-limits__label">
                  {g.label} <span className="nv-limits__note">{g.items.length}</span>
                </span>
                <span className="nv-limits__tokens">{format(total)}</span>
              </button>
              <ul id={`${id}-${g.label}`} hidden={!on}>
                {g.items.map((x) => (
                  <li key={x.label}>
                    <span className="nv-limits__label">{x.label}</span>
                    <span className="nv-limits__tokens">{format(x.tokens)}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      {limits.length > 0 && (
        <div className="nv-limits__plan">
          <p className="nv-limits__plan-head">
            <span>{tr("Plan limits")}{plan && `, ${plan}`}</span>
            {planHref && (
              <a href={planHref} className="nv-limits__link">
                {tr("Manage plan")}
              </a>
            )}
          </p>
          <ul className="nv-limits__limits">
            {limits.map((l) => (
              <li key={l.label}>
                <div className="nv-limits__limit-text">
                  <span className="nv-limits__label">{l.label}</span>
                  {l.resets && <span className="nv-limits__note">{tr("Resets")} {l.resets}</span>}
                  <span className="nv-limits__pct">{Math.round(l.used * 100)}%</span>
                </div>
                <ProgressBar label={tr("{label}: {percent}% used", { label: l.label, percent: Math.round(l.used * 100) })} value={l.used} appearance={l.used >= 0.9 ? "danger" : "default"} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/* ---------- Agent thinking ---------- */

export type AgentThinkingProps = {
  /** What it's doing, in a few words: “Searching the docs”. */
  label?: string;
  /** @deprecated There is one mark now, the moving arch. */
  variant?: "wave" | "orbit" | "sparkles" | "loop";
  /** @deprecated The label no longer shimmers. */
  shimmer?: boolean;
  /** Seconds since startedAt. */
  showTimer?: boolean;
  startedAt?: number;
  /** @deprecated The mark takes the accent. */
  tone?: "neutral" | "accent";
  className?: string;
};

/** The line that shows an agent is working, above the composer. The same as WorkIndicator, with a
 *  timer from the moment it appears. */
export function AgentThinking({ label: labelProp, showTimer = true, startedAt, className }: AgentThinkingProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Thinking") : labelProp;
  const [start] = useState(() => startedAt ?? Date.now());
  return (
    <WorkIndicator className={className} startedAt={showTimer ? start : undefined}>
      {label}
    </WorkIndicator>
  );
}
