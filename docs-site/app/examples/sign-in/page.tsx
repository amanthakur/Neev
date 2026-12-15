import type { Metadata } from "next";
import { SignIn } from "./sign-in";

export const metadata: Metadata = { title: "Example sign in", description: "A two-step sign in built with Neev: email and password, then a one-time code." };

export default function SignInPage() {
  return <SignIn />;
}
