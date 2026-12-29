"use client";

import { Box, Button, Portal, Text } from "@amanthakur/neev";
import { useState } from "react";

export default function PortalDemo() {
  const [show, setShow] = useState(false);
  return (
    <>
      <Button onClick={() => setShow((s) => !s)}>{show ? "Remove the note" : "Add a note to the page"}</Button>
      {show && (
        <Portal>
          <Box padding="l" background="overlay" radius="lg" style={{ position: "fixed", left: 16, bottom: 16, zIndex: 700 }}>
            <Text>Rendered at the end of the page body.</Text>
          </Box>
        </Portal>
      )}
    </>
  );
}
