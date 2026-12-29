"use client";

import { KeybindingHint, Text } from "@amanthakur/neev";

export default function KeybindingHintDemo() {
  return (
    <div className="demo-stack">
      <div className="demo-row">
        <KeybindingHint keys="Mod+K" />
        <KeybindingHint keys="Shift+Enter" />
        <KeybindingHint keys="Mod+Shift+P" />
        <KeybindingHint keys="G I" />
        <KeybindingHint keys="Esc" size="sm" />
      </div>
      <Text tone="muted">Mod shows ⌘ on a Mac and Ctrl on Windows and Linux.</Text>
    </div>
  );
}
