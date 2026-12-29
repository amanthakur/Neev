"use client";

// Example account settings. Changes are kept in this browser only; nothing is sent anywhere.
import { useId, useState, type FormEvent, type ReactNode } from "react";
import {
  Avatar,
  Badge,
  Lozenge,
  Button,
  Checkbox,
  CopyButton,
  Dialog,
  DialogContent,
  DialogFooter,
  Field,
  Input,
  Meter,
  RelativeTime,
  SectionHeader,
  SectionMessage,
  Switch,
  toast,
  useConfirm,
} from "@amanthakur/neev";
import { AppShell } from "../_shell/app-shell";
import { makeCodes, passwordStrength, useAccount } from "./store";
import { PhotoEditor } from "./photo-editor";
import { Passkeys } from "./passkeys";
import "./account.css";

const DAY = 86_400_000;
const longDate = (t: number) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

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
  const { state, setState, reset, now } = useAccount();
  const set = (patch: Partial<typeof state>) => setState((s) => ({ ...s, ...patch }));
  const [confirm, dialog] = useConfirm();
  const pwId = useId();

  const [photoOpen, setPhotoOpen] = useState(false);
  const [draft, setDraft] = useState<{ name?: string; email?: string }>({});
  const name = draft.name ?? state.name;
  const email = draft.email ?? state.email;
  const [emailError, setEmailError] = useState<string>();

  const [pw, setPw] = useState({ current: "", next: "", again: "" });
  const [showPw, setShowPw] = useState(false);
  const [pwErrors, setPwErrors] = useState<{ current?: string; next?: string; again?: string }>({});
  const [signOutOthers, setSignOutOthers] = useState(true);
  const strength = passwordStrength(pw.next, [state.name.split(" ")[0], state.email.split("@")[0]]);

  const [showCodes, setShowCodes] = useState(false);
  const sessions = state.sessions;
  const setSessions = (next: typeof sessions | ((all: typeof sessions) => typeof sessions)) =>
    setState((st) => ({ ...st, sessions: typeof next === "function" ? next(st.sessions) : next }));
  const slack = state.slack;
  const setSlack = (v: boolean) => set({ slack: v });
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [typed, setTyped] = useState("");

  const saveProfile = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    const m = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) return setEmailError("Enter an email like name@example.com.");
    setEmailError(undefined);
    const emailChanged = m.toLowerCase() !== state.email.toLowerCase();
    set({ name: n || state.name, pendingEmail: emailChanged ? m : state.pendingEmail });
    setDraft({});
    toast.success(emailChanged ? `Profile saved. Open the link we sent to ${m} to finish changing your email.` : "Profile saved");
  };

  const changePassword = (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof pwErrors = {};
    if (!pw.current) errs.current = "Enter your current password.";
    if (strength.score < 2) errs.next = strength.score === 0 ? "Use at least 12 characters." : (strength.hint ?? "Choose a stronger password.");
    if (pw.next && pw.again !== pw.next) errs.again = "The two new passwords don't match.";
    setPwErrors(errs);
    if (Object.keys(errs).length) return;
    setPw({ current: "", next: "", again: "" });
    set({ passwordChanged: Date.now() });
    if (signOutOthers) setSessions((all) => all.filter((s) => s.current));
    toast.success(signOutOthers ? "Password changed. Other devices were signed out." : "Password changed");
  };

  const turnOffTwoStep = async () => {
    if (await confirm({ title: "Turn off two-step sign-in?", description: "Anyone with your password could then sign in. Your recovery codes stop working.", confirmLabel: "Turn off", tone: "danger" })) {
      set({ twoStep: false });
      setShowCodes(false);
    }
  };
  const newCodes = async () => {
    if (await confirm({ title: "Make new recovery codes?", description: "Your old codes stop working straight away. Save the new ones somewhere safe.", confirmLabel: "Make new codes" })) {
      set({ codes: makeCodes() });
      setShowCodes(true);
      toast.success("New recovery codes made");
    }
  };
  const downloadCodes = () => {
    const text = `Neev recovery codes for ${state.email}\nEach code works once.\n\n${state.codes.join("\n")}\n`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = "neev-recovery-codes.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const signOut = (id: string, device: string) => {
    const before = sessions;
    setSessions((all) => all.filter((s) => s.id !== id));
    toast(`Signed out ${device}`, { action: { label: "Undo", onClick: () => setSessions(before) } });
  };

  const scheduleDelete = () => {
    set({ deleteOn: Date.now() + 30 * DAY });
    setDeleteOpen(false);
    setTyped("");
  };

  const typedOk = typed.trim().toLowerCase() === state.email.toLowerCase();

  return (
    <AppShell page="account" title="Account" description={state.name}>
      {state.deleteOn && (
        <SectionMessage
          tone="warning"
          title="Your account will be deleted"
          actions={[{ label: "Cancel deletion", onClick: () => (set({ deleteOn: undefined }), toast.success("Deletion cancelled. Your account stays.")) }]}
        >
          On {longDate(state.deleteOn)} we delete your profile, chats and settings, and email {state.email} when it's done. Until then you can sign in and cancel.
        </SectionMessage>
      )}

      <section className="ac-section" aria-label="Profile">
        <SectionHeader title="Profile" description="How you appear to the studio and in replies." headingLevel={2} />
        <Row label="Photo">
          <div className="ac-inline">
            <Avatar name={state.name} src={state.photo} size="lg" />
            <Button size="sm" onClick={() => setPhotoOpen(true)}>
              {state.photo ? "Change photo" : "Add a photo"}
            </Button>
            {state.photo && (
              <Button size="sm" variant="ghost" onClick={() => (set({ photo: undefined }), toast("Photo removed"))}>
                Remove
              </Button>
            )}
          </div>
        </Row>
        <Row label="Name and email">
          <form className="ac-stack" onSubmit={saveProfile} noValidate>
            <Field label="Name">
              <Input value={name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} autoComplete="name" maxLength={60} />
            </Field>
            <Field label="Email" description="We send a link to confirm a new address before it changes." error={emailError}>
              <Input type="email" value={email} onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))} autoComplete="email" inputMode="email" />
            </Field>
            {state.pendingEmail && (
              <div className="ac-pending" role="status">
                <p>
                  Waiting for you to confirm <strong>{state.pendingEmail}</strong>. Until then we keep using {state.email}.
                </p>
                <div className="ac-inline">
                  <Button size="sm" variant="ghost" onClick={() => toast(`Sent a new link to ${state.pendingEmail}`)}>
                    Send the link again
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => (set({ pendingEmail: undefined }), toast("Email change cancelled"))}>
                    Cancel change
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => (set({ email: state.pendingEmail!, pendingEmail: undefined }), toast.success("Email changed"))}>
                    I opened the link
                  </Button>
                </div>
              </div>
            )}
            <Button type="submit" variant="primary" disabled={name === state.name && email === state.email}>
              Save profile
            </Button>
          </form>
        </Row>
      </section>

      <section className="ac-section" aria-label="Sign-in and security">
        <SectionHeader title="Sign-in and security" headingLevel={2} />
        <Row
          label="Password"
          help={
            <>
              Changed <RelativeTime date={state.passwordChanged} switchAfterDays={7} />.
            </>
          }
        >
          <form className="ac-stack" onSubmit={changePassword} noValidate>
            {/* Lets password managers match the password to the account. */}
            <input type="text" name="username" autoComplete="username" value={state.email} readOnly hidden />
            <Field label="Current password" error={pwErrors.current}>
              <Input type={showPw ? "text" : "password"} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" />
            </Field>
            <Field label="New password" error={pwErrors.next} description={strength.hint && pw.next ? strength.hint : "At least 12 characters."}>
              <Input
                type={showPw ? "text" : "password"}
                value={pw.next}
                onChange={(e) => setPw({ ...pw, next: e.target.value })}
                autoComplete="new-password"
                aria-describedby={`${pwId}-strength`}
              />
            </Field>
            <div id={`${pwId}-strength`}>
              <Meter label="Password strength" value={strength.score} max={4} low={2} high={3} goodWhen="high" valueText={strength.label} />
            </div>
            <Field label="New password again" error={pwErrors.again}>
              <Input type={showPw ? "text" : "password"} value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} autoComplete="new-password" />
            </Field>
            <Checkbox label="Show passwords" checked={showPw} onChange={(e) => setShowPw(e.target.checked)} />
            <Checkbox label="Sign out of my other devices" checked={signOutOthers} onChange={(e) => setSignOutOthers(e.target.checked)} />
            <Button type="submit">Change password</Button>
          </form>
        </Row>

        <Row label="Two-step sign-in" help="A code from an app on your phone, as well as your password.">
          <div className="ac-stack">
            {state.twoStep ? (
              <>
                <p className="ac-status">
                  <Lozenge tone="success">
                    On
                  </Lozenge>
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
                <div id="ac-codes" className="ac-codes" hidden={!showCodes}>
                  <p>Each code works once, if you lose your phone. Keep them somewhere safe, away from your password.</p>
                  <ol>
                    {state.codes.map((c) => (
                      <li key={c}>
                        <code>{c}</code>
                      </li>
                    ))}
                  </ol>
                  <div className="ac-inline">
                    <CopyButton value={state.codes.join("\n")} label="Copy codes" size="sm" />
                    <Button size="sm" icon="download" onClick={downloadCodes}>
                      Download
                    </Button>
                    <Button size="sm" variant="ghost" icon="refresh" onClick={newCodes}>
                      Make new codes
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <p className="ac-status">
                  <Lozenge tone="warning">
                    Off
                  </Lozenge>
                  Only your password protects this account.
                </p>
                <Button size="sm" variant="primary" onClick={() => (set({ twoStep: true, codes: makeCodes() }), setShowCodes(true), toast.success("Two-step sign-in is on. Save your new recovery codes."))}>
                  Turn on
                </Button>
              </>
            )}
          </div>
        </Row>

        <Row label="Passkeys" help="Sign in with your fingerprint, face or screen lock instead of a password.">
          <Passkeys passkeys={state.passkeys} onChange={(passkeys) => set({ passkeys })} user={{ name: state.name, email: state.email }} />
        </Row>

        <Row label="Signed in" help="Devices where your account is open now.">
          <div className="ac-stack">
            <ul className="ac-list">
              {sessions.map((s) => (
                <li key={s.id}>
                  <span className="ac-list__main">
                    <strong>
                      {s.device} {s.current && <Badge size="sm">You're here</Badge>}
                    </strong>
                    <span>
                      {s.place}, {s.current ? "active now" : <RelativeTime date={s.seen} switchAfterDays={7} />}
                    </span>
                  </span>
                  {!s.current && (
                    <Button size="sm" variant="ghost" onClick={() => signOut(s.id, s.device)} aria-label={`Sign out ${s.device}`}>
                      Sign out
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            {sessions.length > 1 && (
              <Button
                size="sm"
                icon="logout"
                onClick={() => {
                  const before = sessions;
                  setSessions((all) => all.filter((s) => s.current));
                  toast(`Signed out ${before.length - 1} other devices`, { action: { label: "Undo", onClick: () => setSessions(before) } });
                }}
              >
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
        <Row label="Delete your account" help="Your profile, chats and settings go 30 days after you ask. Studio files you made stay with the studio.">
          {state.deleteOn ? (
            <p className="ac-muted">Deletion is scheduled for {longDate(state.deleteOn)}. Cancel it at the top of this page.</p>
          ) : (
            <Button variant="danger" onClick={() => setDeleteOpen(true)}>
              Delete account
            </Button>
          )}
        </Row>
      </section>

      <p className="ac-note">
        This is an example. What you change here is saved in this browser only and never sent anywhere.{" "}
        <Button size="sm" variant="ghost" onClick={async () => (await confirm({ title: "Reset this example?", description: "Your photo, passkeys and other changes on this page are cleared from this browser.", confirmLabel: "Reset" })) && (reset(), setDraft({}), toast("Example reset"))}>
          Reset example
        </Button>
      </p>

      <PhotoEditor open={photoOpen} onOpenChange={setPhotoOpen} onSave={(photo) => (set({ photo }), toast.success("Photo saved"))} />

      <Dialog open={deleteOpen} onOpenChange={(o) => (setDeleteOpen(o), o || setTyped(""))}>
        <DialogContent title="Delete your account?" appearance="danger" size="sm" description="This can't be undone after 30 days.">
          <div className="ac-stack">
            <ul className="ac-bullets">
              <li>Your profile, chats and personal settings are deleted on {longDate(now + 30 * DAY)}.</li>
              <li>Until then you can sign in and cancel. We email you when it's done.</li>
              <li>Files you made for Neev Studio stay with the studio. The studio's plan isn't affected.</li>
            </ul>
            <Field label={`Type ${state.email} to confirm`}>
              <Input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" spellCheck={false} inputMode="email" />
            </Field>
          </div>
          <DialogFooter>
            <Button onClick={() => setDeleteOpen(false)}>Keep my account</Button>
            <Button variant="danger" disabled={!typedOk} onClick={scheduleDelete}>
              Delete account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {dialog}
    </AppShell>
  );
}
