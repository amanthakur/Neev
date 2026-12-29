"use client";

import { useEffect, useState } from "react";
import { AudioMessage } from "@amanthakur/neev";
import { demoVoiceUrl } from "./_tone";

export default function AudioMessageDemo() {
  const [src, setSrc] = useState("");
  useEffect(() => {
    const url = demoVoiceUrl(4);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, []);
  if (!src) return <div className="demo-stack demo-narrow" aria-busy="true" />;
  return (
    <div className="demo-stack demo-narrow">
      <AudioMessage src={src} transcript="Can you restock the indigo stoles before Friday?" />
      <AudioMessage src={src} from="agent" label="Neev's reply" transcript="Done. I’ve asked Asha Textiles for 120 more; they’ll arrive on Thursday." />
    </div>
  );
}
