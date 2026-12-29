"use client";

import { Divider, Field, Input, SocialButton, toast } from "@amanthakur/neev";

// Neev ships no logos. Pass the provider's own mark from their brand kit as `icon`.
const mark = <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="currentColor" /></svg>;

export default function SocialButtonDemo() {
  return (
    <div className="demo-stack demo-narrow">
      <SocialButton provider="your identity provider" icon={mark} onClick={() => toast("Redirecting to sign in")} />
      <SocialButton provider="work account" action="Sign in with" icon={mark} loading />
      <Divider>or</Divider>
      <Field label="Email">
        <Input type="email" placeholder="name@studio.in" />
      </Field>
    </div>
  );
}
