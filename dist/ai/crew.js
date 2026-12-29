"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { WorkIndicator } from "./work.js";
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { cx } from "../lib/cx.js";
import { label, useLabels } from "../lib/labels.js";
import { useHeightMotion } from "../lib/motion.js";
import { Icon } from "../lib/icons.js";
import { NeevCharacter } from "../components/character.js";
import { NEEV_CHARACTERS } from "../components/brand.js";
import { Button } from "../components/button.js";
import { Input, Select, Textarea } from "../components/field.js";
import { Switch } from "../components/choice.js";
import { SegmentedControl } from "../components/choosers.js";
import { ProgressBar } from "../components/progress.js";
/* ---------- Agent avatar ---------- */
export const AGENT_SHAPES = ["round", "pointed", "cusped", "stepped", "pebble", "petal", "bloom", "square", "spark", "cloud", "leaf", "gem", "moon"];
export const AGENT_EXPRESSIONS = ["calm", "happy", "curious", "focused", "sleepy", "surprised"];
export const AGENT_COLORS = ["own", "indigo", "rose", "sky", "jade", "amber", "slate"];
// Each shape is a radius around the centre, by angle. Drawn as a closed path of 96 points.
const RADIUS = {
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
function shapePath(shape, r = 40, cx = 50, cy = 52) {
    const f = RADIUS[shape];
    const pts = Array.from({ length: 96 }, (_, i) => {
        const t = (i / 96) * Math.PI * 2;
        const k = f(t) * r;
        return `${(cx + Math.cos(t) * k).toFixed(2)} ${(cy + Math.sin(t) * k).toFixed(2)}`;
    });
    return `M${pts.join("L")}Z`;
}
const FACE = {
    calm: { eyes: _jsxs(_Fragment, { children: [_jsx("ellipse", { cx: "38", cy: "48", rx: "4", ry: "5.5" }), _jsx("ellipse", { cx: "62", cy: "48", rx: "4", ry: "5.5" })] }), mouth: "M42 64 Q50 69 58 64" },
    happy: { eyes: _jsxs(_Fragment, { children: [_jsx("path", { d: "M33 50 Q38 43 43 50" }), _jsx("path", { d: "M57 50 Q62 43 67 50" })] }), mouth: "M39 62 Q50 74 61 62" },
    curious: { eyes: _jsxs(_Fragment, { children: [_jsx("ellipse", { cx: "38", cy: "48", rx: "4", ry: "5.5" }), _jsx("ellipse", { cx: "62", cy: "47", rx: "5.5", ry: "7" })] }), mouth: "M46 65 Q50 68 54 65" },
    focused: { eyes: _jsxs(_Fragment, { children: [_jsx("rect", { x: "33", y: "46", width: "10", height: "4", rx: "2" }), _jsx("rect", { x: "57", y: "46", width: "10", height: "4", rx: "2" })] }), mouth: "M43 65 L57 65" },
    sleepy: { eyes: _jsxs(_Fragment, { children: [_jsx("path", { d: "M33 49 Q38 53 43 49" }), _jsx("path", { d: "M57 49 Q62 53 67 49" })] }), mouth: "M46 65 Q50 67 54 65" },
    surprised: { eyes: _jsxs(_Fragment, { children: [_jsx("circle", { cx: "38", cy: "47", r: "6" }), _jsx("circle", { cx: "62", cy: "47", r: "6" })] }), mouth: "M50 61 a4 5 0 1 0 0.01 0" },
};
/** How an agent's expression looks on one of Neev's characters. */
const MOOD = { calm: "calm", happy: "happy", curious: "calm", focused: "focused", sleepy: "asleep", surprised: "surprised" };
const isCharacter = (shape) => NEEV_CHARACTERS.includes(shape);
const SIZES = { xs: 24, sm: 32, md: 48, lg: 72, xl: 112 };
/** A drawn face for an AI agent: one of Neev's four characters, or a soft paper shape, with eyes that blink hello.
 *  Give each agent its own shape and colour, so people tell them apart without reading. */
export function AgentAvatar({ name, shape = "round", expression = "calm", color = "own", size = "md", state = "idle", decorative, className }) {
    const tr = useLabels();
    const id = useId();
    const face = FACE[expression];
    // A stable offset per name, so a row of agents doesn't blink in step.
    const delay = [...name].reduce((t, c) => t + c.charCodeAt(0), 0) % 25;
    return (_jsx("span", { className: cx("nv-agent-avatar", className), "data-color": color, "data-state": state, style: { "--size": `${SIZES[size]}px`, "--blink-delay": `${delay / 10}s` }, role: decorative ? undefined : "img", "aria-label": decorative ? undefined : `${name}${state === "thinking" ? tr(", thinking") : state === "speaking" ? tr(", speaking") : ""}`, "aria-hidden": decorative || undefined, children: isCharacter(shape) ? (_jsx(NeevCharacter, { kind: shape, mood: MOOD[expression], look: expression === "curious" ? "right" : "ahead", state: state, size: SIZES[size], color: color === "own" ? undefined : "var(--paper)" })) : (_jsxs("svg", { viewBox: "0 0 100 100", children: [_jsx("defs", { children: _jsx("clipPath", { id: `${id}-clip`, children: _jsx("path", { d: shapePath(shape) }) }) }), _jsxs("g", { className: "nv-agent-avatar__body", children: [_jsx("path", { d: shapePath(shape), className: "nv-agent-avatar__paper" }), _jsx("g", { clipPath: `url(#${id}-clip)`, children: _jsx("path", { d: "M0 70 C 30 58, 70 96, 100 70 L100 100 L0 100 Z", className: "nv-agent-avatar__fold" }) }), _jsxs("g", { className: "nv-agent-avatar__face", children: [_jsx("g", { className: "nv-agent-avatar__eyes", children: face.eyes }), _jsx("path", { d: face.mouth, className: "nv-agent-avatar__mouth" })] })] })] })) }));
}
/** Overlapping agent faces for a group chat or a team of agents. */
export function AgentAvatarGroup({ agents, max = 4, size = "sm", className }) {
    const shown = agents.slice(0, max);
    const extra = agents.length - shown.length;
    return (_jsxs("span", { className: cx("nv-agent-avatar-group", className), role: "img", "aria-label": agents.map((a) => a.name).join(", "), children: [shown.map((a) => (_jsx(AgentAvatar, { ...a, size: size, decorative: true }, a.name))), extra > 0 && (_jsxs("span", { className: "nv-agent-avatar-group__more", "aria-hidden": "true", children: ["+", extra] }))] }));
}
const LANGUAGES = [
    ["auto", label("Detect from the chat")],
    ["en", "English"],
    ["hi", "Hindi"],
    ["es", "Spanish"],
    ["fr", "French"],
    ["de", "German"],
    ["ja", "Japanese"],
];
const SPEEDS = ["0.75", "1", "1.25", "1.5"];
/** The browser's voices. Some browsers fill the list late, and some have none at all. */
function useVoices() {
    const [state, setState] = useState({ voices: [], status: "loading" });
    useEffect(() => {
        if (typeof speechSynthesis === "undefined") {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setState({ voices: [], status: "unsupported" });
            return;
        }
        const read = () => {
            const seen = new Set();
            const voices = speechSynthesis
                .getVoices()
                .filter((v) => !seen.has(v.name) && seen.add(v.name))
                .map((v) => ({ name: v.name, lang: v.lang }));
            if (voices.length)
                setState({ voices, status: "ready" });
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
const SAMPLES = {
    en: (n) => `Hi, I'm ${n}. Ask me anything and I'll get started.`,
    hi: (n) => `नमस्ते, मैं ${n} हूँ। बताइए, मैं क्या करूँ?`,
    es: (n) => `Hola, soy ${n}. Dime qué necesitas y empiezo.`,
    fr: (n) => `Bonjour, je suis ${n}. Dites-moi ce dont vous avez besoin.`,
    de: (n) => `Hallo, ich bin ${n}. Sag mir, was du brauchst.`,
    ja: (n) => `こんにちは、${n}です。何をしましょうか。`,
};
const matches = (v, code) => v.lang.toLowerCase().split(/[-_]/)[0] === code;
/** An agent's identity: face, name, role, language, voice and how it tells you a reply is ready.
 *  Fills the height of its parent, so it fits a side panel, a drawer or a dialog. */
const noSubscribe = () => () => { };
const hasSpeech = () => "speechSynthesis" in window;
const noSpeech = () => false;
export function AgentCreator({ agent, onChange, onClose, title: titleProp, languages = LANGUAGES, shapes = NEEV_CHARACTERS, bare, onPreview, className }) {
    const tr = useLabels();
    const title = titleProp === undefined ? tr("Agent") : titleProp;
    const id = useId();
    const { voices, status } = useVoices();
    const [playing, setPlaying] = useState(false);
    const [abort, setAbort] = useState(null);
    const set = (key, value) => onChange({ ...agent, [key]: value });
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
        if (typeof speechSynthesis !== "undefined")
            speechSynthesis.cancel();
    }, []);
    const stop = () => {
        abort?.abort();
        if (usesBrowser && typeof speechSynthesis !== "undefined")
            speechSynthesis.cancel();
        setPlaying(false);
    };
    const preview = async () => {
        if (!canPlay)
            return;
        if (onPreview) {
            const ctrl = new AbortController();
            setAbort(ctrl);
            setPlaying(true);
            try {
                await onPreview({ agent, text, lang, signal: ctrl.signal });
            }
            finally {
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
        if (v)
            u.voice = v;
        u.onend = () => setPlaying(false);
        u.onerror = () => setPlaying(false);
        setPlaying(true);
        speechSynthesis.speak(u);
    };
    const voiceHelp = agent.voice === "off"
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
    const swatches = (key, options, label, render) => (_jsxs("fieldset", { className: "nv-agent-creator__pick", "data-kind": key, children: [_jsx("legend", { children: label }), _jsx("div", { className: "nv-agent-creator__options", children: options.map((o) => (_jsxs("label", { className: "nv-agent-creator__option", title: o[0].toUpperCase() + o.slice(1), children: [_jsx("input", { type: "radio", name: `${id}-${key}`, value: o, checked: agent[key] === o, onChange: () => set(key, o), className: "nv-sr-only" }), render(o), _jsx("span", { className: "nv-sr-only", children: o[0].toUpperCase() + o.slice(1) })] }, o))) })] }));
    return (_jsxs("section", { className: cx("nv-agent-creator", className), "aria-labelledby": bare ? undefined : `${id}-title`, "aria-label": bare ? title : undefined, "data-bare": bare || undefined, children: [_jsxs("header", { className: "nv-agent-creator__head", hidden: bare, children: [_jsx("h2", { id: `${id}-title`, children: title }), onClose && _jsx(Button, { size: "icon-sm", variant: "ghost", icon: "close", "aria-label": tr("Close"), onClick: onClose })] }), _jsxs("div", { className: "nv-agent-creator__body", children: [_jsxs("div", { className: "nv-agent-creator__hero", children: [_jsx(AgentAvatar, { name: agent.name || tr("New agent"), shape: agent.shape, expression: agent.expression, color: agent.color, size: "xl", state: playing ? "speaking" : "idle" }), _jsx("p", { className: "nv-agent-creator__name", children: agent.name || tr("New agent") }), agent.label && _jsx("p", { className: "nv-agent-creator__label", children: agent.label })] }), swatches("shape", shapes.includes(agent.shape) ? shapes : [agent.shape, ...shapes], tr("Character"), (o) => _jsx(AgentAvatar, { name: o, shape: o, expression: agent.expression, color: agent.color, size: "sm", decorative: true })), swatches("expression", AGENT_EXPRESSIONS, tr("Expression"), (o) => _jsx(AgentAvatar, { name: o, shape: agent.shape, expression: o, color: agent.color, size: "sm", decorative: true })), swatches("color", AGENT_COLORS, tr("Colour"), (o) => _jsx("span", { className: "nv-agent-creator__dot", "data-color": o, "data-kind": agent.shape, "aria-hidden": "true" })), _jsxs("div", { className: "nv-agent-creator__fields", children: [_jsxs("label", { className: "nv-agent-creator__field", children: [_jsx("span", { children: tr("Name") }), _jsx(Input, { value: agent.name, onChange: (e) => set("name", e.target.value), maxLength: 40 })] }), _jsxs("label", { className: "nv-agent-creator__field", children: [_jsx("span", { children: tr("Role") }), _jsx(Input, { value: agent.label, onChange: (e) => set("label", e.target.value), placeholder: tr("Cloud engineer"), maxLength: 40 })] }), _jsxs("label", { className: "nv-agent-creator__field", children: [_jsx("span", { children: tr("What it helps with") }), _jsx(Textarea, { rows: 3, value: agent.description, onChange: (e) => set("description", e.target.value), maxLength: 280 })] }), _jsxs("label", { className: "nv-agent-creator__field", children: [_jsx("span", { children: tr("Language") }), _jsx(Select, { value: agent.language, onChange: (e) => set("language", e.target.value), children: languages.map(([code, name]) => (_jsx("option", { value: code, children: name }, code))) })] }), _jsxs("div", { className: "nv-agent-creator__field", children: [_jsx("label", { htmlFor: `${id}-voice`, children: tr("Voice") }), _jsxs("div", { className: "nv-agent-creator__voice", children: [_jsxs(Select, { id: `${id}-voice`, value: agent.voice, onChange: (e) => set("voice", e.target.value), "aria-describedby": voiceHelp ? `${id}-voice-help` : undefined, children: [_jsx("option", { value: "system", children: fitting.length ? tr("Best {language} voice", { language: langName }) : tr("Device default") }), usesBrowser && fitting.length > 0 && (_jsx("optgroup", { label: tr("{language} voices", { language: langName }), children: fitting.map((v) => (_jsx("option", { value: v.name, children: v.name }, v.name))) })), usesBrowser && others.length > 0 && (_jsx("optgroup", { label: tr("Other voices"), children: others.map((v) => (_jsx("option", { value: v.name, children: v.name }, v.name))) })), _jsx("option", { value: "off", children: tr("No voice") })] }), _jsx(Button, { icon: playing ? "stop" : "play", disabled: !playing && !canPlay, onClick: playing ? stop : preview, children: playing ? tr("Stop") : tr("Play sample") })] }), voiceHelp && (_jsx("p", { id: `${id}-voice-help`, className: "nv-agent-creator__help", role: "status", children: voiceHelp }))] }), _jsxs("div", { className: "nv-agent-creator__field", children: [_jsx("span", { "aria-hidden": "true", children: tr("Speaking speed") }), _jsx(SegmentedControl, { label: tr("Speaking speed"), fullWidth: true, value: String(agent.speed), onValueChange: (v) => set("speed", Number(v)), options: SPEEDS.map((v) => ({ value: v, label: `${v}×` })) })] }), _jsx(Switch, { label: tr("Tell me when a reply is ready"), checked: agent.notify, onCheckedChange: (v) => set("notify", v) })] })] })] }));
}
export const formatTokens = (n) => n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(n % 1_000_000 ? 1 : 0)}M` : n >= 1000 ? `${+(n / 1000).toFixed(n % 1000 && n < 100_000 ? 1 : 0)}k` : String(n);
const tint = (i) => `color-mix(in srgb, var(--nv-accent) ${100 - i * 13}%, var(--nv-surface))`;
/** How full an agent's memory for this chat is, what fills it, and how much of the plan is left.
 *  Opens to a breakdown; the bar keeps its colours so the two read together. */
export function AgentLimitsCard({ context, plan, planHref, limits = [], defaultExpanded = false, onExpandedChange, format = formatTokens, className }) {
    const tr = useLabels();
    const id = useId();
    const [open, setOpen] = useState(defaultExpanded);
    const [groups, setGroups] = useState({});
    const live = context.segments.filter((s) => !s.deferred);
    const used = live.reduce((t, s) => t + s.tokens, 0);
    const free = Math.max(0, context.max - used);
    const pct = (n) => `${((n / context.max) * 100).toFixed(1)}%`;
    const toggle = () => {
        setOpen(!open);
        onExpandedChange?.(!open);
    };
    const fold = useHeightMotion(open);
    return (_jsxs("section", { ref: fold, className: cx("nv-limits", className), "aria-labelledby": `${id}-title`, children: [_jsxs("button", { type: "button", className: "nv-limits__head", "aria-expanded": open, "aria-controls": `${id}-detail`, onClick: toggle, children: [_jsx("span", { id: `${id}-title`, className: "nv-limits__title", children: tr("Context window") }), _jsxs("span", { className: "nv-limits__figure", children: [format(used), " ", tr("of"), " ", format(context.max), " (", Math.round((used / context.max) * 100), "%)"] }), _jsx(Icon, { name: "chevron-down", className: "nv-limits__chev" })] }), _jsx("div", { className: "nv-limits__bar", role: "img", "aria-label": tr("{label}, free {free}", { label: live.map((s) => `${s.label} ${format(s.tokens)}`).join(", "), free: format(free) }), children: live.map((s, i) => (_jsx("span", { style: { width: pct(s.tokens), background: s.color ?? tint(i) } }, s.label))) }), _jsxs("div", { id: `${id}-detail`, hidden: !open, className: "nv-limits__detail", children: [_jsxs("ul", { className: "nv-limits__rows", children: [live.map((s, i) => (_jsxs("li", { children: [_jsx("span", { className: "nv-limits__swatch", style: { background: s.color ?? tint(i) }, "aria-hidden": "true" }), _jsx("span", { className: "nv-limits__label", children: s.label }), _jsx("span", { className: "nv-limits__tokens", children: format(s.tokens) }), _jsx("span", { className: "nv-limits__pct", children: pct(s.tokens) })] }, s.label))), _jsxs("li", { "data-free": "", children: [_jsx("span", { className: "nv-limits__swatch", "aria-hidden": "true" }), _jsx("span", { className: "nv-limits__label", children: tr("Free space") }), _jsx("span", { className: "nv-limits__tokens", children: format(free) }), _jsx("span", { className: "nv-limits__pct", children: pct(free) })] }), context.segments
                                .filter((s) => s.deferred)
                                .map((s) => (_jsxs("li", { "data-deferred": "", children: [_jsx("span", { className: "nv-limits__swatch", "aria-hidden": "true" }), _jsxs("span", { className: "nv-limits__label", children: [s.label, " ", _jsx("span", { className: "nv-limits__note", children: tr("loads when used") })] }), _jsx("span", { className: "nv-limits__tokens", children: format(s.tokens) }), _jsx("span", { className: "nv-limits__pct", "aria-label": tr("not counted"), children: "\u2013" })] }, s.label)))] }), context.groups?.map((g) => {
                        const total = g.items.reduce((t, x) => t + x.tokens, 0);
                        const on = !!groups[g.label];
                        return (_jsxs("div", { className: "nv-limits__group", children: [_jsxs("button", { type: "button", "aria-expanded": on, "aria-controls": `${id}-${g.label}`, onClick: () => setGroups({ ...groups, [g.label]: !on }), children: [_jsx(Icon, { name: "chevron-right", className: "nv-limits__chev" }), _jsxs("span", { className: "nv-limits__label", children: [g.label, " ", _jsx("span", { className: "nv-limits__note", children: g.items.length })] }), _jsx("span", { className: "nv-limits__tokens", children: format(total) })] }), _jsx("ul", { id: `${id}-${g.label}`, hidden: !on, children: g.items.map((x) => (_jsxs("li", { children: [_jsx("span", { className: "nv-limits__label", children: x.label }), _jsx("span", { className: "nv-limits__tokens", children: format(x.tokens) })] }, x.label))) })] }, g.label));
                    })] }), limits.length > 0 && (_jsxs("div", { className: "nv-limits__plan", children: [_jsxs("p", { className: "nv-limits__plan-head", children: [_jsxs("span", { children: [tr("Plan limits"), plan && `, ${plan}`] }), planHref && (_jsx("a", { href: planHref, className: "nv-limits__link", children: tr("Manage plan") }))] }), _jsx("ul", { className: "nv-limits__limits", children: limits.map((l) => (_jsxs("li", { children: [_jsxs("div", { className: "nv-limits__limit-text", children: [_jsx("span", { className: "nv-limits__label", children: l.label }), l.resets && _jsxs("span", { className: "nv-limits__note", children: [tr("Resets"), " ", l.resets] }), _jsxs("span", { className: "nv-limits__pct", children: [Math.round(l.used * 100), "%"] })] }), _jsx(ProgressBar, { label: tr("{label}: {percent}% used", { label: l.label, percent: Math.round(l.used * 100) }), value: l.used, appearance: l.used >= 0.9 ? "danger" : "default" })] }, l.label))) })] }))] }));
}
/** The line that shows an agent is working, above the composer. The same as WorkIndicator, with a
 *  timer from the moment it appears. */
export function AgentThinking({ label: labelProp, showTimer = true, startedAt, className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Thinking") : labelProp;
    const [start] = useState(() => startedAt ?? Date.now());
    return (_jsx(WorkIndicator, { className: className, startedAt: showTimer ? start : undefined, children: label }));
}
