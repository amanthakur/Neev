import type { Metadata } from "next";
import { AiChat } from "./ai-chat";

export const metadata: Metadata = {
  title: "Example AI chat",
  description: "A full AI chat built with Neev: thinking, tool calls, web search, agent tasks and answer cards drawn in the conversation.",
};

export default function AiChatPage() {
  return <AiChat />;
}
