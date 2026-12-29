"use client";

import { useState } from "react";
import { Icon } from "@amanthakur/neev";

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="copy"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
    >
      <Icon name={copied ? "check" : "copy"} />
      <span className="nv-sr-only" aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
