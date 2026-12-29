"use client";

import { Avatar, Inline } from "@amanthakur/neev";

export default function AvatarDemo() {
  return (
    <Inline gap="l" wrap>
      <Avatar name="Meera Joshi" size="2xl" presence="online" />
      <Avatar name="Kabir Rao" size="xl" presence="busy" />
      <Avatar name="Ananya Iyer" size="lg" status="approved" />
      <Avatar name="Dev Sharma" size="md" presence="focus" />
      <Avatar name="Isha Patel" size="sm" />
      <Avatar name="Neev" appearance="square" size="lg" />
    </Inline>
  );
}
