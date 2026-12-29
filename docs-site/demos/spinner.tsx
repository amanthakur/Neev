"use client";

import { Button, Inline, Spinner } from "@amanthakur/neev";

export default function SpinnerDemo() {
  return (
    <Inline gap="xl" wrap>
      <Spinner size="xs" />
      <Spinner size="sm" />
      <Spinner />
      <Spinner size="lg" appearance="accent" />
      <Spinner size="xl" appearance="accent" label="Loading orders" />
      <Button variant="primary" disabled>
        <Spinner size="sm" appearance="inverse" label="Saving" />
        Saving
      </Button>
    </Inline>
  );
}
