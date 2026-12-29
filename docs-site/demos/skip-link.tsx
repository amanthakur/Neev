"use client";

import { SkipLink } from "@amanthakur/neev";

export default function SkipLinkDemo() {
  return (
    <div className="skip-demo">
      <p>Click here, then press Tab.</p>
      <SkipLink href="#skip-demo-content" style={{ position: "absolute" }} />
      <a href="#skip-demo-content">A long menu</a>
      <p id="skip-demo-content" tabIndex={-1}>The content of the page.</p>
    </div>
  );
}
