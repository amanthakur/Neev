import type { Metadata } from "next";
import { VoiceAgent } from "./voice-agent";

export const metadata: Metadata = {
  title: "Example voice agent: Talk to Neev",
  description: "A voice agent built with Neev: talk hands-free or hold to talk, interrupt it, read live captions, send voice notes, and keep recordings in your browser.",
};

export default function VoiceAgentPage() {
  return <VoiceAgent />;
}
