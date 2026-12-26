import type { Metadata } from "next";
import { CallRoom } from "../_calls/call-room";

export const metadata: Metadata = {
  title: "Example one-to-one call",
  description: "A call with one other person, built with Neev: your camera and screen, live captions, and Lekha, an agent who asks before she records and writes the notes.",
};

export default function OneToOneCallPage() {
  return <CallRoom kind="one" />;
}
