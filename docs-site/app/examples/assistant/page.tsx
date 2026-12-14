import type { Metadata } from "next";
import { Assistant } from "./assistant";

export const metadata: Metadata = {
  title: "Example AI assistant",
  description: "A full AI chat built with Neev: conversations, a model picker, streaming answers, reasoning, agent steps and sources.",
};

export default function AssistantPage() {
  return <Assistant />;
}
