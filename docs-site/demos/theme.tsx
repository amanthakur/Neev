"use client";

import { ThemeToggle, useTheme } from "@amanthakur/neev";

export default function ThemeDemo() {
  const { resolved } = useTheme();
  return (
    <div className="demo-stack">
      <ThemeToggle />
      <ThemeToggle showLabels />
      <p className="demo-muted">The page is {resolved} right now.</p>
    </div>
  );
}
