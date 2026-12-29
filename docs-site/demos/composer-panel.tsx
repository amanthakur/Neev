"use client";

import { useState } from "react";
import { ChatComposer, ComposerPanel, ComposerTool, toast } from "@amanthakur/neev";

export default function ComposerPanelDemo() {
  const [files, setFiles] = useState(["lookbook-2026.pdf", "price-list.xlsx"]);
  const [web, setWeb] = useState(true);
  const [think, setThink] = useState(false);
  return (
    <div className="demo-wide">
      {files.length > 0 && (
        <ComposerPanel title={`${files.length} files in context`} icon="paperclip" onClose={() => setFiles([])}>
          {files.join(", ")}
        </ComposerPanel>
      )}
      <ChatComposer
        onSend={(text) => toast(`Sent: ${text}${web ? ", with web search" : ""}${think ? ", thinking first" : ""}`)}
        placeholder="Ask about these files"
        tools={
          <>
            <ComposerTool label="Web search" icon="globe" pressed={web} onPressedChange={setWeb} />
            <ComposerTool label="Think first" icon="clock" pressed={think} onPressedChange={setThink} />
          </>
        }
      />
    </div>
  );
}
