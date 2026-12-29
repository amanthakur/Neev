"use client";

import { AttachmentTray, DropArea, MentionTag, type Mention } from "@amanthakur/neev";
import { useState } from "react";

export default function DropAreaDemo() {
  const [files, setFiles] = useState<File[]>([]);
  const [links, setLinks] = useState<Mention[]>([]);
  return (
    <div className="demo-stack demo-wide">
      <DropArea onFiles={(added) => setFiles((all) => [...all, ...added])} onLink={(link) => setLinks((all) => [...all.filter((l) => l.id !== link.id), link])} />
      <AttachmentTray items={files.map((f, i) => ({ id: String(i), name: f.name, size: f.size, type: f.type }))} onRemove={(id) => setFiles((all) => all.filter((_, i) => String(i) !== id))} />
      {links.length > 0 && (
        <div className="demo-row">
          {links.map((l) => (
            <MentionTag key={l.id} mention={l} onRemove={() => setLinks((all) => all.filter((x) => x !== l))} />
          ))}
        </div>
      )}
    </div>
  );
}
