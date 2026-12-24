import type { Metadata } from "next";
import { NeevAiNative } from "./neev-ai-native";

export const metadata: Metadata = {
  title: "Neev-AI-Native",
  description: "The front door of an AI app, built with Neev: a hello, one box, quick starts, spoken chat, saved chats and history.",
};

export default function NeevAiNativePage() {
  return <NeevAiNative />;
}
