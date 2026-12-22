import type { Metadata } from "next";
import { AiWorkspace } from "./ai-workspace";

export const metadata: Metadata = {
  title: "Example AI workspace",
  description: "A chat beside the document it is working on, with every AI edit shown word by word to keep or undo.",
};

export default function AiWorkspacePage() {
  return <AiWorkspace />;
}
