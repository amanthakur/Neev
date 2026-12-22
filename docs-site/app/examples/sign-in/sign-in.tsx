"use client";

// Example sign in: email and password, then a six-digit code. Nothing is sent anywhere;
// any code works except 000000, which shows the error state.
import { NeevMark } from "@/components/neev-mark";
import { useState, type FormEvent } from "react";
import { Button, Checkbox, CodeInput, Divider, FeaturedIcon, Field, Input, Link, ThemeToggle } from "neev";
import "./sign-in.css";

type Step = "password" | "code" | "done";

export function SignIn() {
  const [step, setStep] = useState<Step>("password");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string>();
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string>();

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setEmailError("Enter an email like name@studio.in.");
    setEmailError(undefined);
    setStep("code");
  };
  const verify = (value = code) => {
    if (value.length < 6) return setCodeError("Enter all 6 digits.");
    if (value === "000000") return setCodeError("That code doesn’t match. Check the latest email, or send a new code.");
    setCodeError(undefined);
    setStep("done");
  };

  return (
    <div className="auth">
      <div className="auth__theme">
        <ThemeToggle />
      </div>
      <main className="auth__card">
        {step === "password" && (
          <>
            <NeevMark className="auth__logo" />
            <h1>Sign in to Neev</h1>
            <p className="auth__lead">Welcome back. Your studio is where you left it.</p>
            <form onSubmit={submit} noValidate className="auth__form">
              <Field label="Email" error={emailError}>
                <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@studio.in" />
              </Field>
              <Field label="Password">
                <Input type="password" autoComplete="current-password" />
              </Field>
              <div className="auth__row">
                <Checkbox label="Stay signed in for 30 days" defaultChecked />
                <Link href="#">Forgot password?</Link>
              </div>
              <Button type="submit" variant="primary" className="auth__wide">Sign in</Button>
            </form>
            <Divider>or</Divider>
            <Button icon="lock" className="auth__wide" onClick={() => setStep("code")}>Sign in with a passkey</Button>
            <p className="auth__foot">
              New to Neev? <Link href="#">Create a studio account</Link>
            </p>
          </>
        )}

        {step === "code" && (
          <>
            <FeaturedIcon icon="mail" appearance="halo" size="lg" />
            <h1>Check your email</h1>
            <p className="auth__lead">
              We sent a 6-digit code to <strong>{email || "your email"}</strong>. It works for 10 minutes.
            </p>
            <form
              className="auth__form"
              onSubmit={(e) => {
                e.preventDefault();
                verify();
              }}
            >
              <CodeInput label="Sign-in code" value={code} onChange={setCode} onComplete={verify} invalid={!!codeError} autoFocus />
              {codeError && (
                <p className="auth__error" role="alert">
                  {codeError}
                </p>
              )}
              <Button type="submit" variant="primary" className="auth__wide">Verify code</Button>
            </form>
            <p className="auth__foot">
              No email? <Button variant="link" onClick={() => setCodeError(undefined)}>Send a new code</Button>
            </p>
            <Button variant="ghost" icon="chevron-left" onClick={() => setStep("password")}>Use a different email</Button>
          </>
        )}

        {step === "done" && (
          <>
            <FeaturedIcon icon="check" appearance="halo" tone="success" size="lg" />
            <h1>You’re signed in</h1>
            <p className="auth__lead">Taking you to the studio overview.</p>
            <Button variant="primary" href="../dashboard/" className="auth__wide">Open the dashboard</Button>
          </>
        )}
      </main>
    </div>
  );
}
