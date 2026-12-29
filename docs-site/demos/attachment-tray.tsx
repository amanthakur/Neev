"use client";

import { useEffect, useState } from "react";
import { AttachmentTray, type TrayItem } from "@amanthakur/neev";

const PICTURE = `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#1f2a5c"/><circle cx="20" cy="20" r="9" fill="#e9e4d8"/><circle cx="20" cy="20" r="3" fill="#c9a227"/></svg>')}`;

export default function AttachmentTrayDemo() {
  const [items, setItems] = useState<TrayItem[]>([
    { id: "1", name: "print-sample.png", type: "image/png", previewUrl: PICTURE },
    { id: "2", name: "december-orders.csv", size: 48_200, type: "text/csv" },
    { id: "3", name: "supplier-contract.pdf", size: 1_240_000, status: "uploading", progress: 0.2 },
    { id: "4", name: "lookbook.pdf", size: 9_800_000, status: "error", error: "Too big. Up to 5 MB." },
  ]);
  useEffect(() => {
    const t = setInterval(() => setItems((all) => all.map((f) => (f.status === "uploading" ? { ...f, progress: Math.min(1, (f.progress ?? 0) + 0.1), status: (f.progress ?? 0) >= 0.9 ? "done" : "uploading" } : f))), 500);
    return () => clearInterval(t);
  }, []);
  return <AttachmentTray items={items} onRemove={(id) => setItems((all) => all.filter((f) => f.id !== id))} />;
}
