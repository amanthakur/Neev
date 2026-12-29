"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Parts for sign-in and sign-up pages: a password field you can reveal, a strength meter, and a
// "send a new code" link that waits before it can be used again.
import { useEffect, useId, useState } from "react";
import { cx } from "../lib/cx.js";
import { english, useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
import { Meter } from "./controls.js";
/** A password field with a Show button, so people can check what they typed. Never prefill it. */
export function PasswordInput({ className, icon, size, autoComplete = "current-password", ...props }) {
    const tr = useLabels();
    const [shown, setShown] = useState(false);
    const id = useId();
    const inputId = props.id ?? id;
    return (_jsxs("span", { className: cx("nv-field-wrap", "nv-password", className), "data-size": size, "data-icon": icon ? "" : undefined, children: [icon && _jsx(Icon, { name: icon }), _jsx("input", { ...props, id: inputId, type: shown ? "text" : "password", className: "nv-field", autoComplete: autoComplete, autoCapitalize: "off", autoCorrect: "off", spellCheck: false }), _jsx("button", { type: "button", className: "nv-password__toggle", "aria-label": shown ? tr("Hide password") : tr("Show password"), "aria-controls": inputId, onClick: () => setShown(!shown), children: shown ? tr("Hide") : tr("Show") })] }));
}
/** A quick guide to how strong a password is, from 0 to 4. It guides people as they type; your
 *  server should still check passwords against known leaks. */
export function scorePassword(password, avoid = [], minLength = 12, tr = english) {
    if (!password)
        return { score: 0, label: tr("Not set"), hint: tr("Use at least {count} characters.", { count: minLength }) };
    if (password.length < minLength) {
        const n = minLength - password.length;
        return { score: 0, label: tr("Too short"), hint: n === 1 ? tr("Add 1 more character.") : tr("Add {count} more characters.", { count: n }) };
    }
    const lower = password.toLowerCase();
    if (avoid.some((w) => w.length > 2 && lower.includes(w.toLowerCase())))
        return { score: 1, label: tr("Weak"), hint: tr("Leave out your name and email.") };
    if (/(.)\1{3,}/.test(password) || /(0123|1234|2345|3456|abcd|qwer|asdf|password|passw0rd|letmein)/i.test(password))
        return { score: 1, label: tr("Weak"), hint: tr("Avoid repeats, runs like 1234, and common words.") };
    const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^\w\s]/].filter((r) => r.test(password)).length;
    let score = 2;
    if (password.length >= 16)
        score++;
    if (kinds >= 3 || /\S\s+\S/.test(password))
        score++;
    const s = Math.min(score, 4);
    return { score: s, label: [tr("Too short"), tr("Weak"), tr("Fair"), tr("Good"), tr("Strong")][s], hint: s < 4 ? tr("Longer is stronger. A few unrelated words work well.") : undefined };
}
/** A live meter under a new-password field, with one tip on how to make it stronger. */
export function PasswordStrength({ value, avoid, minLength = 12, id, className }) {
    const tr = useLabels();
    const r = scorePassword(value, avoid, minLength, tr);
    return (_jsxs("div", { className: cx("nv-strength", className), id: id, children: [_jsx(Meter, { label: tr("Password strength"), value: r.score, max: 4, low: 2, high: 3, goodWhen: "high", valueText: r.label }), r.hint && _jsx("p", { className: "nv-strength__hint", children: r.hint })] }));
}
/** "Send a new code in 0:24", then a button. Waiting stops people flooding their own inbox. */
export function ResendCode({ onResend, seconds = 30, destination = "you", className }) {
    const tr = useLabels();
    const [until, setUntil] = useState(() => Date.now() + seconds * 1000);
    const [now, setNow] = useState(() => Date.now());
    const [busy, setBusy] = useState(false);
    const [sent, setSent] = useState(false);
    const left = Math.max(0, Math.ceil((until - now) / 1000));
    useEffect(() => {
        if (left <= 0)
            return;
        const t = setInterval(() => setNow(Date.now()), 250);
        return () => clearInterval(t);
    }, [left]);
    const send = async () => {
        setBusy(true);
        try {
            await onResend();
            setSent(true);
            const t = Date.now();
            setNow(t);
            setUntil(t + seconds * 1000);
        }
        finally {
            setBusy(false);
        }
    };
    const mm = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    return (_jsxs("p", { className: cx("nv-resend", className), children: [_jsx("span", { role: "status", children: sent && left > 0 ? tr("New code sent to {destination}. ", { destination }) : "" }), left > 0 ? (_jsxs("span", { children: [tr("Send a new code in"), " ", _jsx("time", { children: mm })] })) : (_jsx("button", { type: "button", className: "nv-resend__button", onClick: () => !busy && void send(), "aria-disabled": busy || undefined, children: busy ? tr("Sending…") : tr("Send a new code") }))] }));
}
