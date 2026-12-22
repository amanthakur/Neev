import type { Metadata } from "next";
import { SignIn } from "./sign-in";

export const metadata: Metadata = { title: "Example sign in", description: "Sign in, sign up, a code by email and a forgotten password, beside a piece of the product." };

export default function SignInPage() {
  return <SignIn />;
}
