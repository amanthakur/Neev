"use client";

// Example account settings. Nothing here signs anyone in or out; every action shows a message.
import { useState, type FormEvent, type ReactNode } from "react";
import {
  Avatar,
  Badge,
  Button,
  CopyButton,
  Field,
  Input,
  RelativeTime,
  SectionHeader,
  Switch,
  toast,
  useConfirm,
} from "neev";
import { AppShell } from "../_shell/app-shell";
import "./account.css";

const H = 3_600_000;
const NOW = Date.now();
// Made-up codes for the example. A real app makes them on the server and shows them once.
const CODES = ["7KQ2-M9XA", "P4TR-8WZE", "H6NB-2QYC", "D3LF-V7KS", "X9GM-5RJT", "C2WE-6HNP", "R8YU-3KDA", "B5ZQ-4LMV"];

function Row({ label, help, children }: { label: string; help?: ReactNode; children: ReactNode }) {
  return (
    <div className="ac-row">
      <div className="ac-row__label">
        <span>{label}</span>
        {help && <p>{help}</p>}
      </div>
      <div className="ac-row__control">{children}</div>
    </div>
  );
}

export function Account() {
  const [confirm, dialog] = useConfirm();
  const [twoStep, setTwoStep] = useState(true);
  const [showCodes, setShowCodes] = useState(false);
  const [passkeys, setPasskeys] = useState([
    { id: "p1", name: "MacBook Air, Touch ID", added: NOW - 40 * 24 * H },
    { id: "p2", name: "Pixel 9", added: NOW - 9 * 24 * H },
  ]);
  const [sessions, setSessions] = useState([
    { id: "s0", device: "Chrome on macOS", place: "Jaipur, India", seen: NOW, current: true },
    { id: "s1", device: "Neev app on Android", place: "Jaipur, India", seen: NOW - 2 * H },
    { id: "s2", device: "Safari on iPad", place: "Mumbai, India", seen: NOW - 6 * 24 * H },
  ]);
  const [slack, setSlack] = useState(true);
  const [pwError, setPwError] = useState<string>();

  const changePassword = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const next = String(f.get("next") ?? "");
    if (next.length < 12) return setPwError("Use at least 12 characters. A few unrelated words works well.");
    if (next !== String(f.get("again") ?? "")) return setPwError("The two new passwords don't match.");
    setPwError(undefined);
    e.currentTarget.reset();
    toast.success("Password changed. Other devices stay signed in.");
  };
  const turnOffTwoStep = async () => {
    if (await confirm({ title: "Turn off two-step sign-in?", description: "Anyone with your password could then sign in. Your recovery codes stop working.", confirmLabel: "Turn off", tone: "danger" })) {
      setTwoStep(false);
      setShowCodes(false);
    }
  };
  const signOut = async (id: string, device: string) => {
    if (await confirm({ title: `Sign out ${device}?`, description: "That device will need your password, or a passkey, to get back in.", confirmLabel: "Sign out" })) {
      setSessions((all) => all.filter((s) => s.id !== id));
      toast(`Signed out ${device}`);
    }
  };
  const deleteAccount = async () => {
    if (await confirm({ title: "Delete your account?", description: "Your profile, chats and personal settings are deleted after 30 days. Studio data you created stays with the studio. Until then you can sign in to cancel.", confirmLabel: "Delete my account", tone: "danger" })) {
      toast("Nothing was deleted. This is an example.");
    }
  };

  return (
    <AppShell page="account" title="Account" description="Meera Iyer">
      <section className="ac-section" aria-label="Profile">
        <SectionHeader title="Profile" description="How you appear to the studio and in replies." headingLevel={2} />
        <Row label="Photo">
          <div className="ac-inline">
            <Avatar name="Meera Iyer" size="lg" />
            <Button size="sm" onClick={() => toast("Choose a photo: not in this example")}>
              Change photo
            </Button>
          </div>
        </Row>
        <Row label="Name and email">
          <div className="ac-stack">
            <Field label="Name">
              <Input defaultValue="Meera Iyer" autoComplete="name" />
            </Field>
            <Field label="Email" description="We send a link to confirm a new address before it changes.">
              <Input type="email" defaultValue="meera@neevstudio.in" autoComplete="email" />
            </Field>
            <Button variant="primary" onClick={() => toast.success("Profile saved")}>
              Save profile
            </Button>
          </div>
        </Row>
      </section>

      <section className="ac-section" aria-label="Sign-in and security">
        <SectionHeader title="Sign-in and security" headingLevel={2} />
        <Row label="Password" help="Changed 4 months ago.">
          <form className="ac-stack" onSubmit={changePassword} noValidate>
            <Field label="Current password">
              <Input name="current" type="password" autoComplete="current-password" />
            </Field>
            <Field label="New password" error={pwError}>
              <Input name="next" type="password" autoComplete="new-password" />
            </Field>
            <Field label="New password again">
              <Input name="again" type="password" autoComplete="new-password" />
            </Field>
            <Button type="submit">Change password</Button>
          </form>
        </Row>
        <Row label="Two-step sign-in" help="A code from an app on your phone, as well as your password.">
          <div className="ac-stack">
            {twoStep ? (
              <>
                <p className="ac-status">
                  <Badge tone="success" dot>
                    On
                  </Badge>
                  Using an authenticator app
                </p>
                <div className="ac-inline">
                  <Button size="sm" icon={showCodes ? "eye-off" : "eye"} onClick={() => setShowCodes(!showCodes)} aria-expanded={showCodes} aria-controls="ac-codes">
                    {showCodes ? "Hide recovery codes" : "Show recovery codes"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={turnOffTwoStep}>
                    Turn off
                  </Button>
                </div>
                {showCodes && (
                  <div id="ac-codes" className="ac-codes">
                    <p>Each code works once, if you lose your phone. Keep them somewhere safe, away from your password.</p>
                    <ol>
                      {CODES.map((c) => (
                        <li key={c}>
                          <code>{c}</code>
                        </li>
                      ))}
                    </ol>
                    <div className="ac-inline">
                      <CopyButton value={CODES.join("\n")} label="Copy codes" size="sm" />
                      <Button size="sm" variant="ghost" icon="refresh" onClick={() => toast("New codes made. The old ones stopped working. (Example only.)")}>
                        Make new codes
                      </Button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <p className="ac-status">
                  <Badge tone="warning" dot>
                    Off
                  </Badge>
                  Only your password protects this account.
                </p>
                <Button size="sm" variant="primary" onClick={() => setTwoStep(true)}>
                  Turn on
                </Button>
              </>
            )}
          </div>
        </Row>
        <Row label="Passkeys" help="Sign in with your fingerprint, face or screen lock instead of a password.">
          <div className="ac-stack">
            <ul className="ac-list">
              {passkeys.map((p) => (
                <li key={p.id}>
                  <span className="ac-list__main">
                    <strong>{p.name}</strong>
                    <span>
                      Added <RelativeTime date={p.added} switchAfterDays={7} />
                    </span>
                  </span>
                  <Button size="icon-sm" variant="ghost" icon="trash" aria-label={`Remove passkey: ${p.name}`} onClick={() => setPasskeys((all) => all.filter((x) => x.id !== p.id))} />
                </li>
              ))}
            </ul>
            <Button size="sm" icon="plus" onClick={() => toast("Your device asks to create a passkey here. Not in this example.")}>
              Add a passkey
            </Button>
          </div>
        </Row>
        <Row label="Signed in" help="Devices where your account is open now.">
          <div className="ac-stack">
            <ul className="ac-list">
              {sessions.map((s) => (
                <li key={s.id}>
                  <span className="ac-list__main">
                    <strong>
                      {s.device} {s.current && <Badge size="sm">This device</Badge>}
                    </strong>
                    <span>
                      {s.place}, {s.current ? "active now" : <RelativeTime date={s.seen} switchAfterDays={7} />}
                    </span>
                  </span>
                  {!s.current && (
                    <Button size="sm" variant="ghost" onClick={() => signOut(s.id, s.device)}>
                      Sign out
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            {sessions.length > 1 && (
              <Button size="sm" icon="logout" onClick={async () => (await confirm({ title: "Sign out everywhere else?", description: `${sessions.length - 1} other devices will need to sign in again.`, confirmLabel: "Sign out other devices" })) && setSessions((all) => all.filter((s) => s.current))}>
                Sign out of all other devices
              </Button>
            )}
          </div>
        </Row>
      </section>

      <section className="ac-section" aria-label="Connected accounts">
        <SectionHeader title="Connected accounts" description="Apps that sign you in or send you updates." headingLevel={2} />
        <Row label="Slack" help={slack ? "Connected as @meera in Neev Studio." : "Not connected."}>
          <Switch label={slack ? "Connected" : "Connect"} checked={slack} onCheckedChange={setSlack} />
        </Row>
      </section>

      <section className="ac-section ac-danger" aria-label="Delete account">
        <SectionHeader title="Delete account" headingLevel={2} />
        <Row label="Delete your account" help="Your profile and chats go after 30 days. Studio data stays with the studio.">
          <Button variant="danger" onClick={deleteAccount}>
            Delete account
          </Button>
        </Row>
      </section>
      {dialog}
    </AppShell>
  );
}
