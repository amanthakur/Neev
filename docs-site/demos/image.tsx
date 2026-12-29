"use client";

import { Image } from "@amanthakur/neev";

// A drawn placeholder, so the demo needs no photo. Use real photographs in your app.
const quilt =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#2f3f73"/><g fill="none" stroke="#e8e2d4" stroke-width="3">${Array.from({ length: 6 }, (_, r) => Array.from({ length: 8 }, (_, c) => `<circle cx="${25 + c * 50}" cy="${25 + r * 50}" r="14"/><path d="M${25 + c * 50} ${11 + r * 50}v28M${11 + c * 50} ${25 + r * 50}h28"/>`).join("")).join("")}</g></svg>`,
  );

export default function ImageDemo() {
  return (
    <div className="demo-stack">
      <Image src={quilt} alt="Indigo quilt printed with a repeating flower pattern" aspectRatio="4 / 3" radius="lg" />
    </div>
  );
}
