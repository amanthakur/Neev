import type { Metadata } from "next";
import { CallNotes } from "./call-notes";

export const metadata: Metadata = {
  title: "Example call notes",
  description: "What an AI agent kept from a call, built with Neev: a short summary, decisions, tasks and open questions, each linked to the moment it was said.",
};

export default function CallNotesPage() {
  return <CallNotes />;
}
