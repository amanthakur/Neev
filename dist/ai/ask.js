"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from "react";
import { ActionList } from "../components/action-list.js";
import { ModelPicker } from "../components/blocks.js";
import { Popup } from "../components/overlays.js";
import { Tooltip } from "../components/tooltip.js";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { isRtl, useIsoLayoutEffect } from "../lib/hooks.js";
import { waveform } from "../icons/media.js";
import { Icon } from "../lib/icons.js";
import { reducedMotion, useHeightMotion } from "../lib/motion.js";
import { useEntrance } from "../lib/press.js";
import { AttachmentTray } from "./asking.js";
import { formatClock, useRecorder } from "../lib/voice.js";
import { Waveform } from "./voice.js";
/** The small label a mention becomes inside the message. */
export function MentionTag({ mention, onRemove, className }) {
    const tr = useLabels();
    const entering = useEntrance();
    return (_jsxs("span", { className: cx("nv-mention", className), "data-enter": entering || undefined, children: [_jsx(Icon, { name: mention.icon ?? "doc" }), _jsx("span", { className: "nv-mention__label", children: mention.label }), mention.meta && _jsx("span", { className: "nv-mention__meta", children: mention.meta }), onRemove && (_jsx("button", { type: "button", className: "nv-mention__remove", "aria-label": tr("Remove {label}", { label: mention.label }), onClick: onRemove, children: _jsx(Icon, { name: "close" }) }))] }));
}
const optionId = (id, m) => `${id}-${m.id.replace(/[^\w-]/g, "_")}`;
/** The list that opens on “@”. The text box keeps the focus; `active` is the row it points at. */
export function MentionList({ id, items, query = "", active, onPick, side = "top", className }) {
    const tr = useLabels();
    const list = useRef(null);
    const entering = useEntrance();
    useIsoLayoutEffect(() => {
        list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: "nearest" });
    }, [active]);
    if (!items.length)
        return (_jsxs("p", { className: cx("nv-mentions", "nv-mentions--none", className), "data-side": side, role: "status", children: [tr("Nothing called “"), query, tr("”. Keep typing to leave it as text.")] }));
    const groups = [...new Set(items.map((m) => m.group ?? ""))];
    return (_jsx("div", { ref: list, id: id, role: "listbox", "aria-label": tr("Add to your message"), className: cx("nv-mentions", className), "data-side": side, "data-enter": entering || undefined, children: groups.map((g) => (_jsxs("div", { role: "group", "aria-label": g || tr("Suggestions"), children: [g && (_jsx("p", { className: "nv-mentions__group", "aria-hidden": "true", children: g })), items.map((m, i) => (m.group ?? "") === g && (_jsxs("div", { id: optionId(id, m), role: "option", "aria-selected": i === active, className: "nv-mentions__item", 
                    // Keeps the focus, and the caret, in the message.
                    onMouseDown: (e) => e.preventDefault(), onClick: () => onPick(m), children: [_jsx(Icon, { name: m.icon ?? "doc" }), _jsx("span", { children: m.label }), m.meta && _jsx("small", { children: m.meta })] }, m.id)))] }, g))) }));
}
/** What to ask next, in one line that scrolls sideways. */
export function IdeaStrip({ ideas, onPick, label: labelProp, className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Ideas for what to ask next") : labelProp;
    const row = useRef(null);
    const [edge, setEdge] = useState({ start: true, end: true });
    const entering = useEntrance();
    const measure = () => {
        const el = row.current;
        if (!el)
            return;
        const start = Math.abs(el.scrollLeft) < 4;
        const end = Math.abs(el.scrollLeft) + el.clientWidth > el.scrollWidth - 4;
        setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
    };
    useEffect(() => {
        const el = row.current;
        if (!el)
            return;
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, [ideas]);
    const go = (way) => row.current?.scrollBy({ left: way * (isRtl(row.current) ? -1 : 1) * row.current.clientWidth * 0.7, behavior: reducedMotion() ? "auto" : "smooth" });
    return (_jsxs("div", { className: cx("nv-ideas", className), "data-start": edge.start || undefined, "data-end": edge.end || undefined, "data-enter": entering || undefined, children: [!edge.start && (_jsx("button", { type: "button", className: "nv-ideas__go", "aria-label": tr("Earlier ideas"), onClick: () => go(-1), children: _jsx(Icon, { name: "chevron-left" }) })), _jsx("ul", { ref: row, "aria-label": label, onScroll: measure, children: ideas.map((x, i) => (_jsx("li", { style: { animationDelay: `${i * 40}ms` }, children: _jsxs("button", { type: "button", className: "nv-ideas__idea", onClick: () => onPick(x.prompt), children: [x.icon && _jsx(Icon, { name: x.icon }), x.label ?? x.prompt] }) }, x.prompt))) }), !edge.end && (_jsx("button", { type: "button", className: "nv-ideas__go", "aria-label": tr("More ideas"), onClick: () => go(1), children: _jsx(Icon, { name: "chevron-right" }) }))] }));
}
/* ---------- Drop area ---------- */
/** Turns what somebody pasted into a web address, or null when it isn't one. */
export function readLink(text) {
    const t = text.trim();
    if (!t || /\s/.test(t))
        return null;
    try {
        const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(t) ? t : `https://${t}`);
        if (!/^https?:$/.test(url.protocol) || !/\.[a-z]{2,}$/i.test(url.hostname))
            return null;
        const path = url.pathname.replace(/\/$/, "");
        return { id: url.href, label: url.hostname.replace(/^www\./, "") + (path.length > 18 ? `${path.slice(0, 17)}…` : path), icon: "link", href: url.href };
    }
    catch {
        return null;
    }
}
/** The doorway for files. The arch opens while something is held over it. Dragging is never the only way. */
export function DropArea({ onFiles, onLink, accept, title: titleProp, hint: hintProp, over: given, onClose, children, className }) {
    const tr = useLabels();
    const title = titleProp === undefined ? tr("Drop it here") : titleProp;
    const hint = hintProp === undefined ? tr("Photos, documents, voice notes and links") : hintProp;
    const id = useId();
    const [own, setOwn] = useState(false);
    const [link, setLink] = useState(null);
    const [bad, setBad] = useState(false);
    const pick = useRef(null);
    const photo = useRef(null);
    const over = given ?? own;
    // Leaving the link box gives the focus back to the button that opened it.
    const ways = useRef(null);
    const back = useRef(false);
    const closeLink = () => {
        back.current = true;
        setLink(null);
        setBad(false);
    };
    useEffect(() => {
        if (link !== null || !back.current)
            return;
        back.current = false;
        ways.current?.querySelectorAll("button")[1]?.focus();
    }, [link]);
    const entering = useEntrance();
    const take = (list) => list?.length && onFiles([...list]);
    const addLink = () => {
        const found = readLink(link ?? "");
        if (!found)
            return setBad(true);
        onLink?.(found);
        closeLink();
    };
    return (_jsxs("div", { className: cx("nv-drop", className), "data-over": over || undefined, "data-enter": entering || undefined, role: "group", "aria-label": title, onDragOver: given === undefined ? (e) => (e.preventDefault(), setOwn(true)) : undefined, onDragLeave: given === undefined ? (e) => !e.currentTarget.contains(e.relatedTarget) && setOwn(false) : undefined, onDrop: given === undefined
            ? (e) => {
                e.preventDefault();
                setOwn(false);
                take(e.dataTransfer.files);
            }
            : undefined, children: [_jsxs("svg", { className: "nv-drop__arch", viewBox: "0 0 48 42", "aria-hidden": "true", children: [_jsx("path", { d: "M4 41V23a20 20 0 0140 0v18" }), _jsx("path", { d: "M13 41V23a11 11 0 0122 0v18" })] }), link === null ? (_jsxs(_Fragment, { children: [_jsxs("p", { className: "nv-drop__text", children: [_jsx("strong", { children: over ? tr("Let go to add it") : title }), _jsx("span", { children: hint })] }), _jsxs("div", { ref: ways, className: "nv-drop__ways", children: [_jsx("button", { type: "button", className: "nv-drop__way", onClick: () => pick.current?.click(), children: tr("Browse") }), onLink && (_jsx("button", { type: "button", className: "nv-drop__way", onClick: () => setLink(""), children: tr("Paste a link") })), _jsx("button", { type: "button", className: "nv-drop__way nv-drop__way--touch", onClick: () => photo.current?.click(), children: tr("Take a photo") }), children, onClose && (_jsx("button", { type: "button", className: "nv-ask__icon nv-drop__close", "aria-label": tr("Close"), onClick: onClose, children: _jsx(Icon, { name: "close" }) }))] })] })) : (_jsxs("div", { className: "nv-drop__link", children: [_jsx("label", { htmlFor: `${id}-link`, className: "nv-sr-only", children: tr("Web address") }), _jsx("input", { id: `${id}-link`, className: "nv-field", inputMode: "url", autoComplete: "off", placeholder: "example.com/price-list", 
                        // The person just pressed “Paste a link”, so this is where they are going.
                        autoFocus: true, value: link, "aria-invalid": bad || undefined, "aria-describedby": bad ? `${id}-bad` : undefined, onChange: (e) => (setLink(e.target.value), setBad(false)), onKeyDown: (e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                addLink();
                            }
                            else if (e.key === "Escape") {
                                e.preventDefault();
                                e.stopPropagation();
                                closeLink();
                            }
                        } }), _jsx("button", { type: "button", className: "nv-drop__way", onClick: addLink, children: tr("Add link") }), _jsx("button", { type: "button", className: "nv-ask__icon", "aria-label": tr("Back"), onClick: closeLink, children: _jsx(Icon, { name: "close" }) }), bad && (_jsx("p", { id: `${id}-bad`, role: "alert", children: tr("Enter a web address, like example.com/price-list.") }))] })), _jsx("input", { ref: pick, type: "file", multiple: true, hidden: true, accept: accept, onChange: (e) => (take(e.target.files), (e.target.value = "")) }), _jsx("input", { ref: photo, type: "file", accept: "image/*", capture: "environment", hidden: true, onChange: (e) => (take(e.target.files), (e.target.value = "")) })] }));
}
/** A note being recorded, in one line: cancel, the time, the sound, pause, and use it. */
export function RecordingBar({ state, elapsed, analyser, peaks, error, onCancel, onPause, onResume, onDone, doneLabel: doneLabelProp, className }) {
    const tr = useLabels();
    const doneLabel = doneLabelProp === undefined ? tr("Use this note") : doneLabelProp;
    const entering = useEntrance();
    const done = useRef(null);
    const paused = state === "paused";
    return (_jsxs("div", { className: cx("nv-recbar", className), "data-state": error ? "error" : state, "data-enter": entering || undefined, role: "group", "aria-label": tr("Voice note"), children: [_jsx("button", { type: "button", className: "nv-recbar__cancel", onClick: onCancel, children: error ? tr("Close") : tr("Cancel") }), error ? (_jsx("p", { role: "alert", children: error })) : state === "asking" ? (_jsx("p", { role: "status", children: tr("Allow the microphone to start") })) : (_jsxs("div", { className: "nv-recbar__live", children: [_jsx("span", { className: "nv-recbar__dot", "aria-hidden": "true" }), _jsx("span", { className: "nv-sr-only", role: "status", children: paused ? tr("Paused") : tr("Recording") }), _jsx("time", { children: formatClock(elapsed) }), _jsx(Waveform, { analyser: paused ? null : analyser, peaks: peaks, label: paused ? tr("Paused") : tr("Sound level") })] })), !error && (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", className: "nv-ask__icon nv-ask__icon--line", "aria-label": paused ? tr("Resume") : tr("Pause"), disabled: state === "asking", onClick: paused ? onResume : onPause, children: _jsx(Icon, { name: paused ? "mic" : "pause" }, state) }), _jsx("button", { ref: done, type: "button", className: "nv-ask__send", "aria-label": doneLabel, disabled: state === "asking", onClick: onDone, children: _jsx(Icon, { name: "check" }) })] }))] }));
}
const carries = (e) => !!e.dataTransfer && [...e.dataTransfer.types].some((t) => t === "Files" || t === "text/uri-list");
/** One box that changes shape. People write in it, point at things with “@”, drop files on it, and
 *  talk to it, and what they were doing is still there when it changes back. */
export function AskComposer({ onSend, busy = false, onStop, placeholder: placeholderProp, label: labelProp, mentions = [], models, defaultModel, tools = [], defaultTools = [], ideas = [], attachments = false, voice = false, transcribe, maxSeconds = 300, onTalk, compact = false, defaultText = "", defaultMentions = [], defaultMode = "write", disclaimer, disabled, autoFocus, className, }) {
    const tr = useLabels();
    const placeholder = placeholderProp === undefined ? tr("Ask anything") : placeholderProp;
    const label = labelProp === undefined ? tr("Message") : labelProp;
    const id = useId();
    const form = useRef(null);
    const area = useRef(null);
    const [text, setText] = useState(defaultText);
    const [added, setAdded] = useState(defaultMentions);
    const [files, setFiles] = useState([]);
    const [model, setModel] = useState(defaultModel ?? models?.[0]?.id);
    const [on, setOn] = useState(defaultTools);
    const [mode, setMode] = useState(defaultMode);
    const [over, setOver] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [open, setOpen] = useState(false);
    const [writing, setWriting] = useState(false);
    const [note, setNote] = useState("");
    /* Ideas: closing them lasts until there are new ones. */
    const ideaKey = ideas.map((x) => x.prompt).join("|");
    const [closedIdeas, setClosedIdeas] = useState("");
    const showIdeas = mode === "write" && ideas.length > 0 && closedIdeas !== ideaKey && !text && !added.length && !files.length;
    /* “@” */
    const [at, setAt] = useState(null);
    const [active, setActive] = useState(0);
    const [side, setSide] = useState("top");
    const found = at ? mentions.filter((m) => !added.some((a) => a.id === m.id) && `${m.label} ${m.meta ?? ""} ${m.group ?? ""}`.toLowerCase().includes(at.q.toLowerCase())) : [];
    const groups = [...new Set(found.map((m) => m.group ?? ""))];
    const options = groups.flatMap((g) => found.filter((m) => (m.group ?? "") === g)).slice(0, 6);
    const listOpen = !!at && mentions.length > 0 && mode === "write";
    const spot = Math.min(active, Math.max(0, options.length - 1));
    const look = (value, caret) => {
        const hit = mentions.length ? /(^|\s)@([^\s@]{0,24})$/.exec(value.slice(0, caret)) : null;
        if (hit && !at)
            setSide((form.current?.getBoundingClientRect().top ?? 999) < 400 ? "bottom" : "top");
        setAt(hit ? { start: caret - hit[2].length - 1, end: caret, q: hit[2] } : null);
        setActive(0);
    };
    const addMention = (m) => setAdded((all) => (all.some((a) => a.id === m.id) ? all : [...all, m]));
    const pickMention = (m) => {
        if (at)
            setText((text.slice(0, at.start) + text.slice(at.end)).replace(/^\s+/, ""));
        addMention(m);
        setAt(null);
        area.current?.focus();
    };
    /* Pictures are shown while they wait to be sent. */
    const urls = useRef(new Map());
    const [thumbs, setThumbs] = useState({});
    useEffect(() => {
        const map = urls.current;
        return () => map.forEach((u) => URL.revokeObjectURL(u));
    }, []);
    const forget = (which) => {
        urls.current.forEach((u, key) => {
            if (which !== undefined && key !== which)
                return;
            URL.revokeObjectURL(u);
            urls.current.delete(key);
        });
        setThumbs(Object.fromEntries(urls.current));
    };
    const addFiles = (list) => {
        const next = list.map((file) => ({ id: `${file.name}-${file.size}-${file.lastModified}`, name: file.name, size: file.size, type: file.type, file }));
        for (const f of next)
            if (f.type.startsWith("image/") && !urls.current.has(f.id) && typeof URL.createObjectURL === "function")
                urls.current.set(f.id, URL.createObjectURL(f.file));
        setThumbs(Object.fromEntries(urls.current));
        setFiles((all) => [...all, ...next.filter((n) => !all.some((a) => a.id === n.id))]);
        if (next.length)
            setNote(next.length === 1 ? tr("Added {name}", { name: next[0].name }) : tr("Added {count} files", { count: next.length }));
    };
    /* Going from one shape to another keeps the keyboard where the person is. */
    const moveFocus = useRef(false);
    const go = (next) => {
        moveFocus.current = true;
        setAt(null);
        setMode(next);
    };
    useEffect(() => {
        if (!moveFocus.current)
            return;
        moveFocus.current = false;
        if (mode === "write")
            area.current?.focus();
        else
            form.current?.querySelector(mode === "add" ? ".nv-drop__way" : ".nv-recbar__cancel")?.focus();
    }, [mode]);
    /* Files held anywhere over the page open the doorway, so people can see where to let go. */
    useEffect(() => {
        if (!attachments || disabled)
            return;
        let opened = false;
        const enter = (e) => {
            if (opened || !carries(e))
                return;
            opened = true;
            setDragging(true);
            setMode((m) => (m === "write" ? "add" : m));
        };
        const end = () => {
            if (!opened)
                return;
            opened = false;
            setDragging(false);
            setOver(false);
            setMode((m) => (m === "add" ? "write" : m));
        };
        const leave = (e) => !e.relatedTarget && end();
        window.addEventListener("dragenter", enter);
        window.addEventListener("dragleave", leave);
        window.addEventListener("dragend", end);
        window.addEventListener("drop", end);
        return () => {
            window.removeEventListener("dragenter", enter);
            window.removeEventListener("dragleave", leave);
            window.removeEventListener("dragend", end);
            window.removeEventListener("drop", end);
        };
    }, [attachments, disabled]);
    const accepted = (f) => {
        if (typeof attachments !== "string")
            return true;
        return attachments.split(",").some((rule) => {
            const r = rule.trim().toLowerCase();
            if (r.startsWith("."))
                return f.name.toLowerCase().endsWith(r);
            return r.endsWith("/*") ? f.type.startsWith(r.slice(0, -1)) : f.type === r;
        });
    };
    const receive = (list) => {
        const good = list.filter(accepted);
        addFiles(good);
        if (good.length < list.length)
            setNote(tr("{count} not added. This takes {attachments}.", { count: list.length - good.length, attachments: String(attachments) }));
    };
    const drop = {
        onDragOver: (e) => {
            if (!attachments || !carries(e))
                return;
            e.preventDefault();
            setOver(true);
        },
        onDragLeave: (e) => {
            if (!e.currentTarget.contains(e.relatedTarget))
                setOver(false);
        },
        onDrop: (e) => {
            if (!attachments || !carries(e))
                return;
            e.preventDefault();
            setOver(false);
            const list = [...e.dataTransfer.files];
            const link = list.length ? null : readLink(e.dataTransfer.getData("text/uri-list").split("\n")[0]);
            if (link)
                addMention(link);
            receive(list);
            go("write");
        },
    };
    const paste = (e) => {
        const list = [...e.clipboardData.files];
        if (!attachments || !list.length)
            return;
        e.preventDefault();
        receive(list);
    };
    /* Voice */
    const alive = useRef(true);
    useEffect(() => {
        alive.current = true;
        return () => {
            alive.current = false;
        };
    }, []);
    const recorder = useRecorder({
        maxSeconds,
        onStop: async (r) => {
            go("write");
            if (transcribe) {
                setWriting(true);
                try {
                    const words = await transcribe(r);
                    if (alive.current)
                        setText((t) => (t ? `${t.trimEnd()} ${words}` : words));
                }
                catch {
                    if (alive.current)
                        setNote(tr("That couldn’t be turned into words. The recording is attached instead."));
                    if (alive.current)
                        keepNote(r);
                }
                if (alive.current)
                    setWriting(false);
            }
            else
                keepNote(r);
        },
    });
    const keepNote = (r) => {
        const name = tr("Voice note {time}", { time: formatClock(r.duration) });
        const file = new File([r.blob], name, { type: r.mimeType });
        setFiles((all) => [...all, { id: `voice-${r.url}`, name, size: file.size, type: file.type, file }]);
        setNote(tr("{name} added", { name }));
    };
    const record = () => {
        go("record");
        void recorder.start();
    };
    const cancelNote = () => {
        recorder.discard();
        go("write");
    };
    /* One line at rest; opens when used, closes when people go elsewhere and left nothing in it. */
    const filled = !!text || added.length > 0 || files.length > 0 || mode !== "write" || writing;
    const wide = !compact || open || filled || showIdeas;
    useEffect(() => {
        if (!compact || !open)
            return;
        const away = (e) => {
            const t = e.target;
            if (!form.current?.contains(t) && !t.closest?.(".nv-popup, [popover]"))
                setOpen(false);
        };
        document.addEventListener("pointerdown", away);
        return () => document.removeEventListener("pointerdown", away);
    }, [compact, open]);
    const box = useHeightMotion(`${mode}${wide}${showIdeas}${added.length}${files.length}`);
    const canSend = !disabled && !busy && !writing && (!!text.trim() || added.length > 0 || files.length > 0);
    const submit = (words = text) => {
        onSend(words.trim(), { mentions: added, files, tools: on, model });
        setText("");
        setAdded([]);
        setFiles([]);
        setNote("");
        forget();
        setAt(null);
        area.current?.focus();
    };
    const onKeyDown = (e) => {
        if (e.nativeEvent.isComposing)
            return;
        if (listOpen && options.length) {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                return setActive((spot + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
            }
            if ((e.key === "Enter" && !e.shiftKey) || e.key === "Tab") {
                e.preventDefault();
                return pickMention(options[spot]);
            }
        }
        if (e.key === "Escape") {
            if (listOpen) {
                e.preventDefault();
                setAt(null);
            }
            else if (busy)
                onStop?.();
            return;
        }
        const caret = e.currentTarget;
        if (e.key === "Backspace" && caret.selectionStart === 0 && caret.selectionEnd === 0 && added.length) {
            e.preventDefault();
            setNote(tr("Removed {name}", { name: added[added.length - 1].label }));
            return setAdded(added.slice(0, -1));
        }
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (canSend)
                submit();
        }
    };
    const toggle = (tool) => setOn((all) => (all.includes(tool) ? all.filter((t) => t !== tool) : [...all, tool]));
    const recState = recorder.state === "paused" ? "paused" : recorder.state === "recording" ? "recording" : "asking";
    return (_jsxs("form", { ref: form, className: cx("nv-ask", className), "aria-label": tr("Send a message"), "data-mode": mode, "data-wide": wide || undefined, onSubmit: (e) => {
            e.preventDefault();
            if (canSend)
                submit();
        }, onKeyDown: (e) => {
            if (e.key !== "Escape" || mode === "write")
                return;
            e.preventDefault();
            if (mode === "record")
                cancelNote();
            else
                go("write");
        }, ...drop, children: [listOpen && _jsx(MentionList, { id: `${id}-at`, items: options, query: at.q, active: spot, onPick: pickMention, side: side }), _jsx("div", { ref: box, className: "nv-ask__box", children: mode === "add" ? (_jsx(DropArea, { onFiles: (list) => (receive(list), go("write")), onLink: (link) => (addMention(link), go("write")), accept: typeof attachments === "string" ? attachments : undefined, title: dragging ? tr("Drop it here") : tr("Add files or links"), over: over, onClose: () => go("write") })) : mode === "record" ? (_jsx(RecordingBar, { state: recState, elapsed: recorder.elapsed, analyser: recorder.mic.analyser, error: recorder.supported ? recorder.mic.error : tr("This browser can’t record. Try a recent Chrome, Edge, Safari or Firefox."), onCancel: cancelNote, onPause: recorder.pause, onResume: recorder.resume, onDone: recorder.stop })) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: "nv-ask__field", "data-long": text.length > 44 || text.includes("\n") || undefined, children: [_jsx(AttachmentTray, { label: tr("Files to send"), items: files.map((f) => ({ id: f.id, name: f.name, size: f.size, type: f.type, previewUrl: thumbs[f.id] })), onRemove: (fid) => {
                                        forget(fid);
                                        setFiles((all) => all.filter((f) => f.id !== fid));
                                        area.current?.focus();
                                    } }), added.map((m) => (_jsx(MentionTag, { mention: m, onRemove: () => {
                                        setAdded((all) => all.filter((a) => a.id !== m.id));
                                        area.current?.focus();
                                    } }, m.id))), _jsx("label", { htmlFor: id, className: "nv-sr-only", children: label }), _jsx("textarea", { ref: area, id: id, rows: 1, value: text, placeholder: writing ? tr("Writing out your note…") : added.length || files.length ? tr("What should happen with this?") : placeholder, disabled: disabled, autoFocus: autoFocus, "aria-describedby": disclaimer ? `${id}-d` : undefined, "aria-autocomplete": mentions.length ? "list" : undefined, "aria-controls": listOpen && options.length ? `${id}-at` : undefined, "aria-activedescendant": listOpen && options.length ? optionId(`${id}-at`, options[spot]) : undefined, onFocus: () => compact && setOpen(true), onChange: (e) => {
                                        setText(e.target.value);
                                        look(e.target.value, e.target.selectionStart);
                                    }, onClick: (e) => look(text, e.currentTarget.selectionStart), onBlur: () => setAt(null), onPaste: paste, onKeyDown: onKeyDown })] }), showIdeas ? (_jsx("button", { type: "button", className: "nv-ask__icon nv-ask__first", "aria-label": tr("Hide ideas"), onClick: () => (setClosedIdeas(ideaKey), area.current?.focus()), children: _jsx(Icon, { name: "close" }) })) : (attachments && (_jsx("button", { type: "button", className: "nv-ask__icon nv-ask__first", "aria-label": tr("Add files or links"), disabled: disabled, onClick: () => go("add"), children: _jsx(Icon, { name: "plus" }) }))), wide && (_jsx("div", { className: "nv-ask__middle", children: showIdeas ? (_jsx(IdeaStrip, { ideas: ideas, onPick: (prompt) => {
                                    if (!busy && !disabled)
                                        return submit(prompt);
                                    setText(prompt);
                                    area.current?.focus();
                                } })) : (_jsxs(_Fragment, { children: [models && model && (_jsx("span", { className: "nv-ask__model", children: _jsx(ModelPicker, { models: models, value: model, onChange: setModel }) })), tools.slice(0, 2).map((t) => (_jsx(Tooltip, { content: t.label, describes: false, children: _jsx("button", { type: "button", className: "nv-ask__icon nv-ask__tool", "aria-label": t.label, "aria-pressed": on.includes(t.id), disabled: disabled, onClick: () => toggle(t.id), children: _jsx(Icon, { name: t.icon }) }) }, t.id))), tools.length > 0 && (_jsx(Popup, { label: tr("Tools"), className: "nv-ask__menu", trigger: (p) => (_jsx("button", { ...p, type: "button", className: "nv-ask__icon", "data-few": tools.length <= 2 || undefined, disabled: disabled, "aria-label": on.length ? tr("Tools, {count} on", { count: on.length }) : tr("Tools"), children: _jsx(Icon, { name: "more" }) })), children: _jsx(ActionList, { label: tr("Tools"), selectionMode: "multiple", selected: on, onSelectedChange: setOn, items: tools.map((t) => ({ id: t.id, label: t.label, description: t.description, leading: t.icon })) }) }))] })) })), _jsxs("div", { className: "nv-ask__end", children: [voice && (_jsx("button", { type: "button", className: "nv-ask__icon", "aria-label": tr("Record a note"), disabled: disabled || writing, onClick: record, children: _jsx(Icon, { name: "mic" }) })), busy ? (_jsx("button", { type: "button", className: "nv-ask__send", "aria-label": tr("Stop answering"), onClick: onStop, children: _jsx(SwapIcon, { name: "stop" }) }, "stop")) : onTalk && !filled ? (_jsx("button", { type: "button", className: "nv-ask__send nv-ask__talk", "aria-label": tr("Talk instead of writing"), disabled: disabled, onClick: onTalk, children: _jsx(SwapIcon, { name: waveform }) }, "talk")) : (_jsx("button", { type: "submit", className: "nv-ask__send", "aria-label": tr("Send"), disabled: !canSend, children: _jsx(SwapIcon, { name: "arrow-up" }) }, "send"))] })] })) }), _jsx("p", { className: "nv-sr-only", role: "status", children: note }), disclaimer && (_jsx("p", { id: `${id}-d`, className: "nv-composer__disclaimer", children: disclaimer }))] }));
}
function SwapIcon({ name }) {
    const entering = useEntrance();
    return _jsx(Icon, { name: name, className: entering ? "nv-ask__swap" : undefined });
}
