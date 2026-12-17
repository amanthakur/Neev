import type { Metadata } from "next";
import { AgentBuilderExample } from "./agent-builder";

export const metadata: Metadata = {
  title: "Example agent builder",
  description: "Set up an AI agent with Neev and try it as you change it: instructions, model, tools, knowledge and starters.",
};

export default function AgentBuilderPage() {
  return <AgentBuilderExample />;
}
