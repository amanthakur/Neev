import type { Metadata } from "next";
import { MultiAgent } from "./multi-agent";

export const metadata: Metadata = {
  title: "Example multi-agent chat",
  description: "Several AI agents working on one job with Neev: who is doing what, their hand-offs, tasks and progress.",
};

export default function MultiAgentPage() {
  return <MultiAgent />;
}
