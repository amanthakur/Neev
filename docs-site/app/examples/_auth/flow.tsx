"use client";

// The sign-in flow every auth example shares: sign in, sign up, a code by email, forgot password,
// a new password, and done. Each example wraps it in its own layout. Every step has its own address
// (#sign-up, #code…), so Back works and each page can be linked to.
//
// Nothing is sent anywhere. Any details work, except: the password "wrong" shows the sign-in error,
// and the code 000000 shows the code error.
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  NeevCharacter,
  Button,
  Checkbox,
  CodeInput,
  Field,
  Input,
  PasswordInput,
  PasswordStrength,
  ResendCode,
  SocialButton,
  scorePassword,
} from "@amanthakur/neev";

export type AuthView = "sign-in" | "sign-up" | "code" | "forgot" | "reset" | "done";
type CodeFor = "sign-in" | "sign-up" | "reset";
type Copy = { title: string; lead?: ReactNode };

export type AuthFlowProps = {
  /** The product's name, used in titles and messages. */
  product: string;
  /** The product's mark, shown above the title. */
  mark?: ReactNode;
  /** Password: email and password, with a code as an option. Passwordless: email, then a code. */
  mode?: "password" | "passwordless";
  /** Sign-in providers, as their names. A real app uses each provider's official button and mark. */
  providers?: string[];
  /** Put provider buttons above the email form (good when most people use them). */
  providersFirst?: boolean;
  /** Offer a passkey, under the providers. */
  passkey?: boolean;
  /** Centre the heading and text, or keep them on the left edge. */
  align?: "start" | "center";
  signIn?: Copy;
  signUp?: Copy;
  /** The mark or a character above the heading, on the first step only. */
  emblem?: ReactNode;
  /** Where "done" leads, and what its button says. */
  doneHref?: string;
  doneLabel?: string;
  /** Called when someone finishes, instead of the done page. */
  onDone?: (how: "signed-in" | "signed-up" | "reset") => void;
  /** Small print under the form, like the terms. */
  legal?: ReactNode;
  /** "Remember me" on the sign-in form. */
  remember?: boolean;
  /** An id for the step's heading, so a dialog can be named by it. */
  headingId?: string;
  /** Extra buttons under the sign-in step, like "Not now". */
  extra?: ReactNode;
};

const VIEWS: AuthView[] = ["sign-in", "sign-up", "code", "forgot", "reset", "done"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function AuthFlow({
  product,
  mark,
  mode = "password",
  providers = [],
  providersFirst = false,
  passkey = false,
  align = "start",
  signIn,
  signUp,
  emblem,
  doneHref = "../dashboard/",
  doneLabel = "Continue",
  onDone,
  legal,
  remember = true,
  headingId,
  extra,
}: AuthFlowProps) {
  const [view, setViewState] = useState<AuthView>("sign-in");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [codeFor, setCodeFor] = useState<CodeFor>("sign-in");
  const [finished, setFinished] = useState<"signed-in" | "signed-up" | "reset">("signed-in");
  const [busy, setBusy] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [newPw, setNewPw] = useState("");
  const [code, setCode] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Each step has its own address, so Back and links work.
  useEffect(() => {
    const read = (fromLink: boolean) => {
      const h = location.hash.slice(1) as AuthView;
      if (fromLink) {
        moved.current = true;
        setErrors({});
      }
      setViewState(VIEWS.includes(h) ? h : "sign-in");
    };
    read(false);
    const onHash = () => read(true);
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, []);
  // Move focus to the new step's heading, so screen readers start there. On the code step the
  // code boxes take focus instead, so people can type or paste the code straight away.
  useEffect(() => {
    if (moved.current && view !== "code") heading.current?.focus();
  }, [view]);

  const go = (v: AuthView) => {
    moved.current = true;
    setErrors({});
    setCode("");
    if (location.hash.slice(1) !== v) history.pushState(null, "", `#${v}`);
    setViewState(v);
  };
  const run = async (key: string, then: () => void) => {
    setBusy(key);
    await wait(700);
    setBusy(null);
    then();
  };
  const finish = (how: typeof finished) => {
    setFinished(how);
    if (onDone) onDone(how);
    else go("done");
  };
  const sendCode = (purpose: CodeFor) => {
    setCodeFor(purpose);
    go("code");
  };

  const checkEmail = (value: string) => (EMAIL.test(value.trim()) ? undefined : "Enter an email like name@example.com.");

  const submitSignIn = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const em = String(f.get("email") ?? "");
    const pw = String(f.get("password") ?? "");
    const errs = { email: checkEmail(em), password: mode === "password" && !pw ? "Enter your password." : undefined };
    setErrors(errs);
    if (errs.email || errs.password) return;
    setEmail(em.trim());
    if (mode === "passwordless") return void run("sign-in", () => sendCode("sign-in"));
    run("sign-in", () => {
      if (pw === "wrong") setErrors({ password: "That email and password don’t match. Try again, or reset your password." });
      else finish("signed-in");
    });
  };

  const submitSignUp = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const em = String(f.get("email") ?? "");
    const nm = String(f.get("name") ?? "").trim();
    const errs = {
      name: nm ? undefined : "Enter your name, as you'd like teammates to see it.",
      email: checkEmail(em),
      password: scorePassword(newPw, [nm.split(" ")[0], em.split("@")[0]]).score < 2 ? (scorePassword(newPw).hint ?? "Choose a stronger password.") : undefined,
      terms: f.get("terms") ? undefined : "Agree to the terms to create an account.",
    };
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    setEmail(em.trim());
    setName(nm);
    run("sign-up", () => sendCode("sign-up"));
  };

  const verify = (value = code) => {
    if (value.length < 6) return setErrors({ code: "Enter all 6 digits." });
    if (value === "000000") return setErrors({ code: "That code doesn’t match. Check your latest email, or send a new code." });
    setErrors({});
    run("code", () => (codeFor === "reset" ? go("reset") : finish(codeFor === "sign-up" ? "signed-up" : "signed-in")));
  };

  const submitForgot = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const em = String(new FormData(e.currentTarget).get("email") ?? "");
    const err = checkEmail(em);
    setErrors({ email: err });
    if (err) return;
    setEmail(em.trim());
    run("forgot", () => sendCode("reset"));
  };

  const submitReset = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const again = String(new FormData(e.currentTarget).get("again") ?? "");
    const s = scorePassword(newPw, [email.split("@")[0]]);
    const errs = { password: s.score < 2 ? (s.hint ?? "Choose a stronger password.") : undefined, again: again !== newPw ? "The two passwords don’t match." : undefined };
    setErrors(errs);
    if (errs.password || errs.again) return;
    run("reset", () => finish("reset"));
  };

  const provider = (p: string) => run(`p-${p}`, () => finish("signed-in"));
  const providerButtons = providers.length > 0 && (
    <div className="au-providers">
      {providers.map((p) => (
        <SocialButton key={p} provider={p} loading={busy === `p-${p}`} onClick={() => provider(p)} />
      ))}
      {passkey && view === "sign-in" && (
        <Button size="lg" className="au-wide" loading={busy === "p-passkey"} onClick={() => provider("passkey")}>
          Use a passkey
        </Button>
      )}
    </div>
  );

  const head = ({ title, lead }: { title: string; lead?: ReactNode }) => (
    <header className="au-head">
      {view === "done" ? <NeevCharacter kind="cusped" mood="happy" size={88} className="au-face" /> : (view === "sign-in" || view === "sign-up") && emblem ? <div className="au-face">{emblem}</div> : null}
      {mark && <span className="au-brand">{mark}</span>}
      <h1 ref={heading} tabIndex={-1} id={headingId}>
        {title}
      </h1>
      {lead && <p>{lead}</p>}
    </header>
  );
  const back = (to: AuthView = "sign-in", label = "Back to sign in") => (
    <Button variant="ghost" size="sm" className="au-back" onClick={() => go(to)}>
      {label}
    </Button>
  );

  return (
    <div className="au" data-align={align}>
      {view === "sign-in" && (
        <>
          {head({
            title: signIn?.title ?? `Sign in to ${product}`,
            lead: signIn?.lead,
          })}
          {providersFirst && providerButtons}
          {providersFirst && providers.length > 0 && <p className="au-or">or with email</p>}
          <form className="au-form" onSubmit={submitSignIn} noValidate>
            <Field label="Email" error={errors.email}>
              <Input name="email" type="email" size="lg" autoComplete="username" inputMode="email" placeholder="name@example.com" defaultValue={email} />
            </Field>
            {mode === "password" && (
              <Field label="Password" error={errors.password}>
                <PasswordInput size="lg" name="password" autoComplete="current-password" />
              </Field>
            )}
            {mode === "password" && (
              <div className="au-row">
                {remember ? <Checkbox name="remember" label="Remember me" /> : <span />}
                <button type="button" className="au-link" onClick={() => go("forgot")}>
                  Forgot password?
                </button>
              </div>
            )}
            <Button type="submit" variant="primary" size="lg" className="au-wide" loading={busy === "sign-in"}>
              {mode === "password" ? "Sign in" : "Continue with email"}
            </Button>
          </form>
          {mode === "password" && (
            <button type="button" className="au-link au-center" onClick={() => sendCodeFromSignIn()}>
              Email me a sign-in code instead
            </button>
          )}
          {!providersFirst && providers.length > 0 && <p className="au-or">or</p>}
          {!providersFirst && providerButtons}
          {mode === "password" && (
            <p className="au-foot">
              New to {product}?{" "}
              <button type="button" className="au-link" onClick={() => go("sign-up")}>
                Create an account
              </button>
            </p>
          )}
          {legal && <p className="au-legal">{legal}</p>}
          {extra}
        </>
      )}

      {view === "sign-up" && (
        <>
          {head({
            title: signUp?.title ?? `Create your ${product} account`,
            lead: signUp?.lead ?? (
              <>
                Already have an account?{" "}
                <button type="button" className="au-link" onClick={() => go("sign-in")}>
                  Sign in
                </button>
              </>
            ),
          })}
          {providersFirst && providerButtons}
          {providersFirst && providers.length > 0 && <p className="au-or">or with email</p>}
          <form className="au-form" onSubmit={submitSignUp} noValidate>
            <Field label="Name" error={errors.name}>
              <Input size="lg" name="name" autoComplete="name" defaultValue={name} />
            </Field>
            <Field label="Work email" error={errors.email}>
              <Input name="email" type="email" size="lg" autoComplete="email" inputMode="email" placeholder="name@example.com" defaultValue={email} />
            </Field>
            <Field label="Password" error={errors.password}>
              <PasswordInput size="lg" name="password" autoComplete="new-password" value={newPw} onChange={(e) => setNewPw(e.target.value)} aria-describedby="au-strength" />
            </Field>
            <PasswordStrength id="au-strength" value={newPw} avoid={[email.split("@")[0]]} />
            <div>
              <Checkbox
                name="terms"
                label="I agree to the terms and the privacy policy"
                aria-invalid={errors.terms ? true : undefined}
                aria-describedby={errors.terms ? "au-terms-error" : undefined}
              />
              {errors.terms && (
                <p className="au-error" id="au-terms-error">
                  {errors.terms}
                </p>
              )}
            </div>
            <Button type="submit" variant="primary" size="lg" className="au-wide" loading={busy === "sign-up"}>
              Create account
            </Button>
          </form>
          {!providersFirst && providers.length > 0 && <p className="au-or">or</p>}
          {!providersFirst && providerButtons}
        </>
      )}

      {view === "code" && (
        <>
          {head({
            title: "Check your email",
            lead: (
              <>
                We sent a 6-digit code to <strong>{email || "your email"}</strong>. It works for 10 minutes.
              </>
            ),
          })}
          <form
            className="au-form"
            onSubmit={(e) => {
              e.preventDefault();
              verify();
            }}
            noValidate
          >
            <CodeInput label={codeFor === "reset" ? "Reset code" : "Sign-in code"} value={code} onChange={setCode} onComplete={verify} invalid={!!errors.code} autoFocus />
            {errors.code && (
              <p className="au-error" role="alert">
                {errors.code}
              </p>
            )}
            <Button type="submit" variant="primary" size="lg" className="au-wide" loading={busy === "code"}>
              {codeFor === "reset" ? "Continue" : codeFor === "sign-up" ? "Verify and create account" : "Sign in"}
            </Button>
          </form>
          <ResendCode destination={email || "your email"} onResend={() => wait(600)} />
          <p className="au-muted">Can’t find it? Check spam, or make sure {email || "the email"} is right.</p>
          {back(codeFor === "sign-up" ? "sign-up" : codeFor === "reset" ? "forgot" : "sign-in", "Use a different email")}
        </>
      )}

      {view === "forgot" && (
        <>
          {head({ title: "Reset your password", lead: "Enter your email and we’ll send a code to choose a new password." })}
          <form className="au-form" onSubmit={submitForgot} noValidate>
            <Field label="Email" error={errors.email}>
              <Input name="email" type="email" size="lg" autoComplete="username" inputMode="email" defaultValue={email} placeholder="name@example.com" />
            </Field>
            <Button type="submit" variant="primary" size="lg" className="au-wide" loading={busy === "forgot"}>
              Send reset code
            </Button>
          </form>
          {back()}
        </>
      )}

      {view === "reset" && (
        <>
          {head({ title: "Choose a new password", lead: `For ${email || "your account"}. You’ll stay signed in on this device.` })}
          <form className="au-form" onSubmit={submitReset} noValidate>
            <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
            <Field label="New password" error={errors.password}>
              <PasswordInput size="lg" name="password" autoComplete="new-password" value={newPw} onChange={(e) => setNewPw(e.target.value)} aria-describedby="au-strength-reset" />
            </Field>
            <PasswordStrength id="au-strength-reset" value={newPw} avoid={[email.split("@")[0]]} />
            <Field label="New password again" error={errors.again}>
              <PasswordInput size="lg" name="again" autoComplete="new-password" />
            </Field>
            <Button type="submit" variant="primary" size="lg" className="au-wide" loading={busy === "reset"}>
              Save new password
            </Button>
          </form>
        </>
      )}

      {view === "done" && (
        <>
          {head({
            title: finished === "signed-up" ? `Welcome to ${product}${name ? `, ${name.split(" ")[0]}` : ""}` : finished === "reset" ? "Password changed" : "You’re signed in",
            lead: finished === "reset" ? "Use your new password next time. Other devices were signed out." : finished === "signed-up" ? "Your account is ready." : `Welcome back to ${product}.`,
          })}
          <Button href={doneHref} variant="primary" size="lg" className="au-wide">
            {doneLabel}
          </Button>
          {back("sign-in", "Start this example again")}
        </>
      )}
    </div>
  );

  function sendCodeFromSignIn() {
    const input = document.querySelector<HTMLInputElement>('.au-form input[name="email"]');
    const em = input?.value ?? email;
    const err = checkEmail(em);
    if (err) return setErrors({ email: err });
    setEmail(em.trim());
    run("sign-in", () => sendCode("sign-in"));
  }
}
