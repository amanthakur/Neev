"use client";

import { Heading, Stack } from "@amanthakur/neev";

export default function HeadingDemo() {
  return (
    <Stack gap="s" className="demo-wide">
      {(["2xl", "xl", "lg", "md", "sm", "xs", "2xs"] as const).map((s) => (
        <Heading key={s} size={s} as="p">
          {s}: December orders
        </Heading>
      ))}
    </Stack>
  );
}
