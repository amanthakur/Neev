"use client";

// Parts for sign-in and sign-up pages: a password field you can reveal, a strength meter, and a
// "send a new code" link that waits before it can be used again.
import { useEffect, useId, useState, type ComponentProps } from "react";
import { cx } from "../lib/cx.ts";
import { english, useLabels, type Say } from "../lib/labels.tsx";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { Meter } from "./controls.tsx";
import type { ControlSize } from "./field.tsx";

/* ---------- Password input ---------- */

export type PasswordInputProps = Omit<ComponentProps<"input">, "size" | "type"> & {
  /** An icon inside the field, at the start, such as "lock". */
  icon?: IconSource;
  size?: ControlSize;
  /** "current-password" when signing in, "new-password" when choosing one. */
  autoComplete?: "current-password" | "new-password";
};

/** A password field with a Show button, so people can check what they typed. Never prefill it. */
export function PasswordInput({ className, icon, size, autoComplete = "current-password", ...props }: PasswordInputProps) {
  const tr = useLabels();
  const [shown, setShown] = useState(false);
  const id = useId();
  const inputId = props.id ?? id;
  return (
    <span className={cx("nv-field-wrap", "nv-password", className)} data-size={size} data-icon={icon ? "" : undefined}>
      {icon && <Icon name={icon} />}
      <input
        {...props}
        id={inputId}
        type={shown ? "text" : "password"}
        className="nv-field"
        autoComplete={autoComplete}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
      />
      <button
        type="button"
        className="nv-password__toggle"
        aria-label={shown ? tr("Hide password") : tr("Show password")}
        aria-controls={inputId}
        onClick={() => setShown(!shown)}
      >
        {shown ? tr("Hide") : tr("Show")}
      </button>
    </span>
  );
}

/* ---------- Password strength ---------- */

export type PasswordScore = { score: 0 | 1 | 2 | 3 | 4; label: string; hint?: string };

/** A quick guide to how strong a password is, from 0 to 4. It guides people as they type; your
 *  server should still check passwords against known leaks. */
export function scorePassword(password: string, avoid: string[] = [], minLength = 12, tr: Say = english): PasswordScore {
  if (!password) return { score: 0, label: tr("Not set"), hint: tr("Use at least {count} characters.", { count: minLength }) };
  if (password.length < minLength) {
    const n = minLength - password.length;
    return { score: 0, label: tr("Too short"), hint: n === 1 ? tr("Add 1 more character.") : tr("Add {count} more characters.", { count: n }) };
  }
  const lower = password.toLowerCase();
  if (avoid.some((w) => w.length > 2 && lower.includes(w.toLowerCase()))) return { score: 1, label: tr("Weak"), hint: tr("Leave out your name and email.") };
  if (/(.)\1{3,}/.test(password) || /(0123|1234|2345|3456|abcd|qwer|asdf|password|passw0rd|letmein)/i.test(password))
    return { score: 1, label: tr("Weak"), hint: tr("Avoid repeats, runs like 1234, and common words.") };
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^\w\s]/].filter((r) => r.test(password)).length;
  let score = 2;
  if (password.length >= 16) score++;
  if (kinds >= 3 || /\S\s+\S/.test(password)) score++;
  const s = Math.min(score, 4) as PasswordScore["score"];
  return { score: s, label: [tr("Too short"), tr("Weak"), tr("Fair"), tr("Good"), tr("Strong")][s], hint: s < 4 ? tr("Longer is stronger. A few unrelated words work well.") : undefined };
}

export type PasswordStrengthProps = {
  /** The password being typed. */
  value: string;
  /** Words the password shouldn't contain, like the person's name and email. */
  avoid?: string[];
  minLength?: number;
  /** Point the password field's aria-describedby at this id. */
  id?: string;
  className?: string;
};

/** A live meter under a new-password field, with one tip on how to make it stronger. */
export function PasswordStrength({ value, avoid, minLength = 12, id, className }: PasswordStrengthProps) {
  const tr = useLabels();
  const r = scorePassword(value, avoid, minLength, tr);
  return (
    <div className={cx("nv-strength", className)} id={id}>
      <Meter label={tr("Password strength")} value={r.score} max={4} low={2} high={3} goodWhen="high" valueText={r.label} />
      {r.hint && <p className="nv-strength__hint">{r.hint}</p>}
    </div>
  );
}

/* ---------- Resend code ---------- */

export type ResendCodeProps = {
  /** Called when someone asks for a new code. Return a promise to show "Sending…". */
  onResend: () => void | Promise<void>;
  /** Seconds to wait before a new code can be sent. */
  seconds?: number;
  /** Where the code goes, said after it is sent: "your email", "+91 98•••• 4210". */
  destination?: string;
  className?: string;
};

/** "Send a new code in 0:24", then a button. Waiting stops people flooding their own inbox. */
export function ResendCode({ onResend, seconds = 30, destination = "you", className }: ResendCodeProps) {
  const tr = useLabels();
  const [until, setUntil] = useState(() => Date.now() + seconds * 1000);
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  useEffect(() => {
    if (left <= 0) return;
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
    } finally {
      setBusy(false);
    }
  };
  const mm = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  return (
    <p className={cx("nv-resend", className)}>
      <span role="status">{sent && left > 0 ? tr("New code sent to {destination}. ", { destination }) : ""}</span>
      {left > 0 ? (
        <span>
          {tr("Send a new code in")} <time>{mm}</time>
        </span>
      ) : (
        <button type="button" className="nv-resend__button" onClick={() => !busy && void send()} aria-disabled={busy || undefined}>
          {busy ? tr("Sending…") : tr("Send a new code")}
        </button>
      )}
    </p>
  );
}
