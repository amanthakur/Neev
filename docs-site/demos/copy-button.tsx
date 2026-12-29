"use client";

import { CopyButton, Code } from "@amanthakur/neev";

export default function CopyButtonDemo() {
  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Code>npm install github:amanthakur/Neev</Code>
        <CopyButton value="npm install github:amanthakur/Neev" label="Copy install command" iconOnly variant="ghost" size="sm" />
      </div>
      <CopyButton value="https://amanthakur.github.io/Neev/" label="Copy link" />
    </div>
  );
}
