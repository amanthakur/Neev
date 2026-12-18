import type { Metadata } from "next";
import { Account } from "./account";

export const metadata: Metadata = { title: "Example account settings", description: "Account settings built with Neev: profile, password, two-step sign-in with recovery codes, passkeys, sessions, connected accounts and account deletion." };

export default function AccountPage() {
  return <Account />;
}
