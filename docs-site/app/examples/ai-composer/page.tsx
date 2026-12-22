import type { Metadata } from "next";
import { AiComposer } from "./ai-composer";

export const metadata: Metadata = {
  title: "Example AI composer",
  description: "One box to write in, drop files on and talk to, with each of its four states side by side.",
};

export default function AiComposerPage() {
  return <AiComposer />;
}
