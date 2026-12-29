"use client";

import { AvatarGroup, Stack } from "@amanthakur/neev";

const team = ["Meera Joshi", "Kabir Rao", "Ananya Iyer", "Dev Sharma", "Isha Patel", "Rohan Mehta", "Sara Khan", "Tara Nair"].map((name) => ({ name }));

export default function AvatarGroupDemo() {
  return (
    <Stack gap="l">
      <AvatarGroup people={team} label="Watching this order" />
      <AvatarGroup people={team} appearance="grid" max={10} size="sm" label="Studio team" />
    </Stack>
  );
}
