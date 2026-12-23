import type { Metadata } from "next";
import { AgentTimeline } from "./agent-timeline";

export const metadata: Metadata = {
  title: "Example agent timeline",
  description: "A team of AI agents on one timeline, built with Neev: who is doing what now, who talked to whom, the reports, and every decision the lead agent made.",
};

export default function AgentTimelinePage() {
  return <AgentTimeline />;
}
