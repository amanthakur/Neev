"use client";

import { demos } from "@/demos";

export function Preview({ slug }: { slug: string }) {
  const Demo = demos[slug];
  return <div className="preview">{Demo ? <Demo /> : null}</div>;
}
