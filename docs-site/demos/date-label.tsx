"use client";

import { DateLabel, Inline, todayISO } from "@amanthakur/neev";
import { useSyncExternalStore } from "react";

const shift = (iso: string, days: number) => {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export default function DateLabelDemo() {
  const today = useSyncExternalStore(() => () => {}, todayISO, () => "2026-12-15");
  return (
    <Inline gap="s" wrap>
      <DateLabel value={shift(today, -3)} due />
      <DateLabel value={today} due />
      <DateLabel value={shift(today, 4)} due />
      <DateLabel value={shift(today, 10)} tone="success" />
    </Inline>
  );
}
