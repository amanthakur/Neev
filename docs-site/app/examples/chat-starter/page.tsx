import type { Metadata } from "next";
import { ChatStarter } from "./chat-starter";

export const metadata: Metadata = { title: "Example chat starter", description: "The smallest complete AI chat built with Neev: suggestions, model picker, tools, attachments and streaming replies." };

export default function ChatStarterPage() {
  return <ChatStarter />;
}
