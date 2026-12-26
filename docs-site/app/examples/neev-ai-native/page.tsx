import type { Metadata } from "next";
import { GREETING_ID, greeting } from "./greeting";
import { NeevAiNative } from "./neev-ai-native";

export const metadata: Metadata = {
  title: "Neev-AI-Native",
  description: "The front door of an AI app, built with Neev: a hello, one box, quick starts, spoken chat, saved chats and history.",
};

export default function NeevAiNativePage() {
  return (
    <>
      <NeevAiNative />
      {/* Only the visitor's browser knows their time of day. This runs before the first paint. */}
      <script dangerouslySetInnerHTML={{ __html: `document.getElementById("${GREETING_ID}").textContent=(${greeting.toString()})(new Date().getHours())` }} />
    </>
  );
}
