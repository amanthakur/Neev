"use client";

import { useEffect, useState } from "react";
import { Button, Card, WritingInPlace } from "@amanthakur/neev";

const TEXT = "Printed by hand in Bagru with a mud resist called dabu, then dipped in indigo three times. Small breaks in the pattern show where the mud cracked, so no two quilts are the same.";

export default function WritingInPlaceDemo() {
  const [n, setN] = useState(96);
  const [writing, setWriting] = useState(true);
  useEffect(() => {
    if (!writing) return;
    const t = setTimeout(() => (n >= TEXT.length ? setWriting(false) : setN(n + 2)), 60);
    return () => clearTimeout(t);
  }, [n, writing]);
  return (
    <div className="demo-stack">
      <Card>
        <WritingInPlace text={TEXT.slice(0, n)} writing={writing} lines={n < 60 ? 3 : n < 130 ? 2 : 1} label="Writing the description" onStop={() => setWriting(false)} />
      </Card>
      {!writing && (
        <Button
          size="sm"
          onClick={() => {
            setN(0);
            setWriting(true);
          }}
        >
          Write it again
        </Button>
      )}
    </div>
  );
}
