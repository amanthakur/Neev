"use client";

import { Button, Checkbox, Popup, Stack, Text } from "@amanthakur/neev";
import { useState } from "react";

export default function PopupDemo() {
  const [paid, setPaid] = useState(true);
  const [late, setLate] = useState(false);
  const count = Number(paid) + Number(late);
  return (
    <Popup label="Filter orders" trigger={(p) => <Button {...p} icon="filter">{count ? `Filters (${count})` : "Filters"}</Button>}>
      {(close) => (
        <Stack gap="m">
          <Text weight="semibold">Show only</Text>
          <Checkbox label="Paid orders" checked={paid} onChange={(e) => setPaid(e.target.checked)} />
          <Checkbox label="Late orders" checked={late} onChange={(e) => setLate(e.target.checked)} />
          <Button size="sm" variant="primary" onClick={close}>
            Done
          </Button>
        </Stack>
      )}
    </Popup>
  );
}
