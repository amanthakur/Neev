"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Parts for sign-in and sign-up pages: a password field you can reveal, a strength meter, and a
// "send a new code" link that waits before it can be used again.
import { useEffect, useId, useState } from "react";
import { cx } from "../lib/cx.js";
import { Icon } from "../lib/icons.js";
import { Meter } from "./controls.js";
/** A password field with a Show button, so people can check what they typed. Never prefill it. */
export function PasswordInput({ className, icon, size, autoComplete = "current-password", ...props }) {
    const [shown, setShown] = useState(false);
    const id = useId();
    const inputId = props.id ?? id;
    return (_jsxs("span", { className: cx("nv-field-wrap", "nv-password", className), "data-size": size, "data-icon": icon ? "" : undefined, children: [icon && _jsx(Icon, { name: icon }), _jsx("input", { ...props, id: inputId, type: shown ? "text" : "password", className: "nv-field", autoComplete: autoComplete, autoCapitalize: "off", autoCorrect: "off", spellCheck: false }), _jsx("button", { type: "button", className: "nv-password__toggle", "aria-label": shown ? "Hide password" : "Show password", "aria-controls": inputId, onClick: () => setShown(!shown), children: shown ? "Hide" : "Show" })] }));
}
/** A quick guide to how strong a password is, from 0 to 4. It guides people as they type; your
 *  server should still check passwords against known leaks. */
export function scorePassword(password, avoid = [], minLength = 12) {
    if (!password)
        return { score: 0, label: "Not set", hint: `Use at least ${minLength} characters.` };
    if (password.length < minLength) {
        const n = minLength - password.length;
        return { score: 0, label: "Too short", hint: `Add ${n} more character${n === 1 ? "" : "s"}.` };
    }
    const lower = password.toLowerCase();
    if (avoid.some((w) => w.length > 2 && lower.includes(w.toLowerCase())))
        return { score: 1, label: "Weak", hint: "Leave out your name and email." };
    if (/(.)\1{3,}/.test(password) || /(0123|1234|2345|3456|abcd|qwer|asdf|password|passw0rd|letmein)/i.test(password))
        return { score: 1, label: "Weak", hint: "Avoid repeats, runs like 1234, and common words." };
    const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^\w\s]/].filter((r) => r.test(password)).length;
    let score = 2;
    if (password.length >= 16)
        score++;
    if (kinds >= 3 || /\S\s+\S/.test(password))
        score++;
    const s = Math.min(score, 4);
    return { score: s, label: ["Too short", "Weak", "Fair", "Good", "Strong"][s], hint: s < 4 ? "Longer is stronger. A few unrelated words work well." : undefined };
}
/** A live meter under a new-password field, with one tip on how to make it stronger. */
export function PasswordStrength({ value, avoid, minLength = 12, id, className }) {
    const r = scorePassword(value, avoid, minLength);
    return (_jsxs("div", { className: cx("nv-strength", className), id: id, children: [_jsx(Meter, { label: "Password strength", value: r.score, max: 4, low: 2, high: 3, goodWhen: "high", valueText: r.label }), r.hint && _jsx("p", { className: "nv-strength__hint", children: r.hint })] }));
}
/** "Send a new code in 0:24", then a button. Waiting stops people flooding their own inbox. */
export function ResendCode({ onResend, seconds = 30, destination = "you", className }) {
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
    return (_jsxs("p", { className: cx("nv-resend", className), children: [_jsx("span", { role: "status", children: sent && left > 0 ? `New code sent to ${destination}. ` : "" }), left > 0 ? (_jsxs("span", { children: ["Send a new code in ", _jsx("time", { children: mm })] })) : (_jsx("button", { type: "button", className: "nv-resend__button", onClick: () => !busy && void send(), "aria-disabled": busy || undefined, children: busy ? "Sending…" : "Send a new code" }))] }));
}
