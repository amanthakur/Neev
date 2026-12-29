"use client";

import { useRef, useState } from "react";
import { FileUploader, type UploadItem } from "@amanthakur/neev";

export default function FileUploaderDemo() {
  const [files, setFiles] = useState<UploadItem[]>([
    { id: "a", name: "indigo-dabu-bedsheet.jpg", size: 1_840_000, status: "done" },
    { id: "b", name: "kantha-quilt-detail.png", size: 3_200_000, progress: 0.64, status: "uploading" },
    { id: "c", name: "lookbook-2026.pdf", size: 8_400_000, status: "error", error: "Upload stopped. Check your connection and retry." },
  ]);
  const next = useRef(0);
  const finish = (ids: string[]) => setTimeout(() => setFiles((all) => all.map((f) => (ids.includes(f.id) ? { ...f, status: "done", progress: 1, error: undefined } : f))), 1500);
  return (
    <div className="demo-wide">
      <FileUploader
        label="Product photos"
        files={files}
        accept="image/*,.pdf"
        maxSize={10_000_000}
        hint="PNG, JPG or PDF, up to 10 MB"
        onAdd={(list) => {
          const added: UploadItem[] = list.map((f) => ({ id: `n${next.current++}`, name: f.name, size: f.size, progress: 0.1, status: "uploading" }));
          setFiles((all) => [...all, ...added]);
          finish(added.map((a) => a.id));
        }}
        onRemove={(id) => setFiles((all) => all.filter((f) => f.id !== id))}
        onRetry={(id) => {
          setFiles((all) => all.map((f) => (f.id === id ? { ...f, status: "uploading", progress: 0.2, error: undefined } : f)));
          finish([id]);
        }}
      />
    </div>
  );
}
