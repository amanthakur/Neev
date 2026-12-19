"use client";

// Everything this example changes is kept in this browser only (localStorage). Nothing is sent anywhere.
import { useEffect, useState } from "react";

const KEY = "neev-example-account";

export type Passkey = { id: string; name: string; added: number; real: boolean };
export type Session = { id: string; device: string; place: string; seen: number; current?: boolean };
export type AccountState = {
  name: string;
  email: string;
  pendingEmail?: string;
  photo?: string;
  passwordChanged: number;
  twoStep: boolean;
  codes: string[];
  passkeys: Passkey[];
  deleteOn?: number;
  sessions: Session[];
  slack: boolean;
};

const DAY = 86_400_000;
export const makeCodes = () =>
  Array.from({ length: 8 }, () => {
    const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const r = crypto.getRandomValues(new Uint8Array(8));
    const s = [...r].map((n) => a[n % a.length]).join("");
    return `${s.slice(0, 4)}-${s.slice(4)}`;
  });

export function initialAccount(now: number): AccountState {
  return {
    name: "Meera Iyer",
    email: "meera@neevstudio.in",
    passwordChanged: now - 122 * DAY,
    twoStep: true,
    codes: ["7KQ2-M9XA", "P4TR-8WZE", "H6NB-2QYC", "D3LF-V7KS", "X9GM-5RJT", "C2WE-6HNP", "R8YU-3KDA", "B5ZQ-4LMV"],
    passkeys: [{ id: "demo-mac", name: "MacBook Air, Touch ID", added: now - 40 * DAY, real: false }],
    sessions: [
      { id: "s0", device: "This browser", place: "Jaipur, India", seen: now, current: true },
      { id: "s1", device: "Neev app on Android", place: "Jaipur, India", seen: now - 2 * 3_600_000 },
      { id: "s2", device: "Safari on iPad", place: "Mumbai, India", seen: now - 6 * DAY },
    ],
    slack: true,
  };
}

/** The saved account, read after the page loads so the static HTML and the browser agree. */
export function useAccount() {
  const [now] = useState(() => Date.now());
  const [state, setState] = useState<AccountState>(() => initialAccount(now));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setState({ ...initialAccount(now), ...JSON.parse(raw) });
    } catch {
      /* Private mode or bad data: start from the example. */
    }
    setReady(true);
  }, [now]);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* Storage full (a large photo) or blocked: the page still works for this visit. */
    }
  }, [state, ready]);
  const reset = () => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* Blocked storage: nothing to clear. */
    }
    setState(initialAccount(Date.now()));
  };
  return { state, setState, reset, now };
}

/** A rough strength score from 0 to 4, enough to guide people. A real app checks on the server too. */
export function passwordStrength(pw: string, avoid: string[]): { score: number; label: string; hint?: string } {
  if (!pw) return { score: 0, label: "Not set" };
  if (pw.length < 12) return { score: 0, label: "Too short", hint: `Add ${12 - pw.length} more character${12 - pw.length === 1 ? "" : "s"}.` };
  const lower = pw.toLowerCase();
  if (avoid.some((w) => w.length > 2 && lower.includes(w.toLowerCase()))) return { score: 1, label: "Weak", hint: "Leave out your name and email." };
  if (/(.)\1{3,}/.test(pw) || /(0123|1234|2345|abcd|qwer|asdf|password|passw0rd)/i.test(pw)) return { score: 1, label: "Weak", hint: "Avoid repeats, runs like 1234 and common words." };
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^\w]/].filter((r) => r.test(pw)).length;
  let score = 2;
  if (pw.length >= 16) score++;
  if (kinds >= 3 || /\s/.test(pw.trim())) score++;
  score = Math.min(score, 4);
  const label = ["Too short", "Weak", "Fair", "Good", "Strong"][score];
  return { score, label, hint: score < 4 ? "Longer is stronger. A few unrelated words works well." : undefined };
}
