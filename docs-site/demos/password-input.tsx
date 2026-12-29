"use client";

import { useState } from "react";
import { CodeInput, Field, PasswordInput, PasswordStrength, ResendCode, toast } from "@amanthakur/neev";

export default function PasswordInputDemo() {
  const [pw, setPw] = useState("");
  return (
    <div className="demo-stack demo-narrow">
      <Field label="Password">
        <PasswordInput icon="lock" />
      </Field>
      <Field label="Choose a password">
        <PasswordInput autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} aria-describedby="demo-strength" />
      </Field>
      <PasswordStrength id="demo-strength" value={pw} avoid={["meera"]} />
      <CodeInput label="Code from your email" length={6} />
      <ResendCode seconds={10} destination="meera@neevstudio.in" onResend={() => void toast("Sent a new code")} />
    </div>
  );
}
