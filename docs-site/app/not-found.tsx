import type { Metadata } from "next";
import Link from "next/link";
import { NeevCharacter } from "@amanthakur/neev";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="lost">
      <NeevCharacter kind="stepped" look="pointer" size={136} />
      <h1>We can’t find that page</h1>
      <p>The link may be old, or the page has moved.</p>
      <p>
        <Link href="/">Go to the Neev home page</Link> or <Link href="/docs/components/">see all components</Link>
      </p>
    </main>
  );
}
