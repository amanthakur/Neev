import type { Metadata } from "next";
import { SignUpContinue } from "./sign-up-continue";

export const metadata: Metadata = {
  title: "Example sign up: Sign up to continue",
  description: "An AI-native, passwordless sign up built with Neev. It appears over the app when someone tries to send a message, and sends it once they're in.",
};

export default function SignUpContinuePage() {
  return <SignUpContinue />;
}
