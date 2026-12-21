import type { Metadata } from "next";
import { AskNeev } from "./ask-neev";

export const metadata: Metadata = {
  title: "Example sign in: Ask Neev",
  description: "An AI-native sign in built with Neev: a story panel in the AI gradient, and the full flow of sign in, sign up, email code and password reset.",
};

export default function AskNeevPage() {
  return <AskNeev />;
}
