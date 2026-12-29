"use client";

// Passkeys with the browser's real prompt (WebAuthn). This example has no server: it keeps only the
// passkey's name and id in this browser, and nothing checks it at sign-in.
import { useState } from "react";
import { Button, Dialog, DialogContent, DialogFooter, Field, Input, RelativeTime, toast } from "@amanthakur/neev";
import type { Passkey } from "./store";

const b64url = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

function guessDevice() {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua)) return "iPad";
  if (/Android/.test(ua)) return "Android phone";
  if (/Mac/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Windows PC";
  return "";
}

type Step = "explain" | "waiting" | "name";

export function Passkeys({ passkeys, onChange, user }: { passkeys: Passkey[]; onChange: (next: Passkey[]) => void; user: { name: string; email: string } }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("explain");
  const [error, setError] = useState<string>();
  const [made, setMade] = useState<{ id: string; name: string }>();

  const start = () => {
    setStep("explain");
    setError(undefined);
    setMade(undefined);
    setOpen(true);
  };

  const create = async () => {
    setError(undefined);
    if (typeof window === "undefined" || !window.PublicKeyCredential || !navigator.credentials?.create) {
      setError("This browser can't make passkeys. Try a recent Safari, Chrome, Edge or Firefox.");
      return;
    }
    setStep("waiting");
    try {
      const cred = (await navigator.credentials.create({
        publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)),
          rp: { name: "Neev example" },
          user: { id: crypto.getRandomValues(new Uint8Array(16)), name: user.email, displayName: user.name },
          pubKeyCredParams: [
            { type: "public-key", alg: -7 },
            { type: "public-key", alg: -257 },
          ],
          authenticatorSelection: { residentKey: "preferred", userVerification: "preferred" },
          attestation: "none",
          timeout: 120_000,
          excludeCredentials: passkeys.filter((p) => p.real).map((p) => ({ type: "public-key" as const, id: Uint8Array.from(atob(p.id.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)) })),
        },
      })) as PublicKeyCredential | null;
      if (!cred) throw new DOMException("No passkey", "NotAllowedError");
      const device = guessDevice();
      setMade({ id: b64url(cred.rawId), name: device ? `${device} passkey` : "New passkey" });
      setStep("name");
    } catch (e) {
      setStep("explain");
      const name = e instanceof DOMException ? e.name : "";
      setError(
        name === "NotAllowedError"
          ? "No passkey was added. The prompt was closed or timed out. Try again when you're ready."
          : name === "InvalidStateError"
            ? "This device already has a passkey for this account."
            : name === "SecurityError"
              ? "Passkeys only work on a secure (https) page."
              : "Your device couldn't make a passkey. Try again, or use another device.",
      );
    }
  };

  const save = () => {
    if (!made) return;
    onChange([...passkeys, { id: made.id, name: made.name.trim() || "Passkey", added: Date.now(), real: true }]);
    setOpen(false);
    toast.success("Passkey added");
  };

  const remove = (p: Passkey) => {
    const before = passkeys;
    onChange(passkeys.filter((x) => x.id !== p.id));
    toast(`Removed ${p.name}`, {
      description: p.real ? "It's still saved on your device. Delete it in your device's password settings." : undefined,
      action: { label: "Undo", onClick: () => onChange(before) },
    });
  };

  return (
    <div className="ac-stack">
      {passkeys.length ? (
        <ul className="ac-list">
          {passkeys.map((p) => (
            <li key={p.id}>
              <span className="ac-list__main">
                <strong>{p.name}</strong>
                <span>
                  Added <RelativeTime date={p.added} switchAfterDays={7} />
                  {!p.real && ", example"}
                </span>
              </span>
              <Button size="sm" variant="ghost" onClick={() => remove(p)} aria-label={`Remove ${p.name}`}>
                Remove
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ac-muted">No passkeys yet. Add one to sign in without a password.</p>
      )}
      <Button size="sm" icon="plus" onClick={start}>
        Add a passkey
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title={step === "name" ? "Name this passkey" : "Add a passkey"}
          description={step === "name" ? "So you can tell your passkeys apart later." : "Sign in with your fingerprint, face or screen lock instead of a password."}
          size="sm"
        >
          {step === "name" && made ? (
            <Field label="Name">
              <Input value={made.name} onChange={(e) => setMade({ ...made, name: e.target.value })} maxLength={40} autoFocus />
            </Field>
          ) : (
            <div className="ac-stack">
              <p className="ac-muted">
                Your device will ask you to confirm, then save a passkey for this site in its password manager. This is an example with no server: the passkey is real, but nothing
                uses it to sign you in. You can delete it later in your device's password settings.
              </p>
              {step === "waiting" && (
                <p role="status" className="ac-muted">
                  Waiting for your device…
                </p>
              )}
              {error && (
                <p className="ac-error" role="alert">
                  {error}
                </p>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            {step === "name" ? (
              <Button variant="primary" onClick={save}>
                Save passkey
              </Button>
            ) : (
              <Button variant="primary" onClick={create} disabled={step === "waiting"}>
                {error ? "Try again" : "Continue"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
