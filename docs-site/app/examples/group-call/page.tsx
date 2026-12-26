import type { Metadata } from "next";
import { CallRoom } from "../_calls/call-room";

export const metadata: Metadata = {
  title: "Example group call",
  description: "A group call built with Neev: six people in arched windows, screen sharing, and Lekha, an agent who takes the notes while people talk.",
};

export default function GroupCallPage() {
  return <CallRoom kind="group" />;
}
