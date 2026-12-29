"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { FeaturedIcon } from "./featured-icon.tsx";
import { ProgressBar } from "./progress.tsx";

export type UploadItem = {
  id: string;
  name: string;
  /** In bytes. */
  size: number;
  /** From 0 to 1 while uploading. */
  progress?: number;
  status: "uploading" | "done" | "error";
  /** Why it failed, in plain words. */
  error?: string;
};

export type FileUploaderProps = {
  /** The files and their state. You own this list and update it as uploads report progress. */
  files: UploadItem[];
  /** Called with the files people chose or dropped that passed the checks. Start uploads here. */
  onAdd: (files: File[]) => void;
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  /** File types, like "image/*,.pdf". */
  accept?: string;
  /** Largest file in bytes. Bigger files are refused with a message. */
  maxSize?: number;
  multiple?: boolean;
  /** The line under the call to action, like "PNG, JPG or PDF, up to 10 MB". */
  hint?: ReactNode;
  disabled?: boolean;
  /** Names the drop zone, like "Product photos". */
  label?: string;
  className?: string;
};

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}

function iconFor(name: string): IconSource {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg", "avif"].includes(ext)) return "image";
  if (["csv", "xlsx", "xls"].includes(ext)) return "table";
  if (["zip", "rar", "7z"].includes(ext)) return "folder";
  return "doc";
}

function accepts(file: File, accept?: string) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  return accept.split(",").some((rule) => {
    const r = rule.trim().toLowerCase();
    if (r.startsWith(".")) return name.endsWith(r);
    if (r.endsWith("/*")) return file.type.startsWith(r.slice(0, -1));
    return file.type === r;
  });
}

/** A drop zone and a list of files with their progress. People drop files or press to choose them;
 *  files that are the wrong type or too big are refused with a reason before upload starts. */
export function FileUploader({ files, onAdd, onRemove, onRetry, accept, maxSize, multiple = true, hint, disabled, label: labelProp, className }: FileUploaderProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Upload files") : labelProp;
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [refused, setRefused] = useState<string[]>([]);
  const hintId = useId();

  const take = (list: FileList | null) => {
    if (!list || disabled) return;
    const ok: File[] = [];
    const no: string[] = [];
    for (const f of Array.from(list).slice(0, multiple ? undefined : 1)) {
      if (!accepts(f, accept)) no.push(tr("{name} isn’t a type you can upload here.", { name: f.name }));
      else if (maxSize && f.size > maxSize) no.push(tr("{name} is {size}; the limit is {limit}.", { name: f.name, size: formatBytes(f.size), limit: formatBytes(maxSize) }));
      else ok.push(f);
    }
    setRefused(no);
    if (ok.length) onAdd(ok);
  };

  return (
    <div className={cx("nv-uploader", className)} data-disabled={disabled ? "" : undefined}>
      <div
        className="nv-uploader__zone"
        data-over={over ? "" : undefined}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          take(e.dataTransfer.files);
        }}
      >
        <FeaturedIcon icon="upload" appearance="tile" size="md" />
        <p className="nv-uploader__cta">
          <button type="button" className="nv-uploader__pick" onClick={() => input.current?.click()} disabled={disabled} aria-describedby={hintId}>
            {tr("Choose")} {multiple ? "files" : tr("a file")}
          </button>{" "}
          {tr("or drag and drop")}
        </p>
        {hint && (
          <p id={hintId} className="nv-uploader__hint">
            {hint}
          </p>
        )}
        <input
          ref={input}
          type="file"
          hidden
          accept={accept}
          multiple={multiple}
          aria-label={label}
          onChange={(e) => {
            take(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {refused.length > 0 && (
        <div role="alert">
          <ul className="nv-uploader__refused">
            {refused.map((r) => (
              <li key={r}>
                <Icon name="alert-circle" />
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}
      {files.length > 0 && (
        <ul className="nv-uploader__list" aria-label={tr("Files")}>
          {files.map((f) => (
            <li key={f.id} className="nv-uploader__file" data-status={f.status}>
              <span className="nv-uploader__type" aria-hidden="true">
                <Icon name={iconFor(f.name)} />
                <span>{f.name.split(".").pop()?.slice(0, 4).toUpperCase()}</span>
              </span>
              <div className="nv-uploader__info">
                <p className="nv-uploader__name">{f.name}</p>
                <p className="nv-uploader__meta">
                  {formatBytes(f.size)}
                  {f.status === "done" && (
                    <span className="nv-uploader__done">
                      <Icon name="check-circle" />
                      {tr("Uploaded")}
                    </span>
                  )}
                  {f.status === "error" && <span className="nv-uploader__error">{f.error ?? tr("Upload failed.")}</span>}
                </p>
                {f.status === "uploading" && <ProgressBar label={tr("Uploading {name}", { name: f.name })} value={f.progress} />}
              </div>
              <div className="nv-uploader__actions">
                {f.status === "error" && onRetry && (
                  <button type="button" className="nv-uploader__btn" onClick={() => onRetry(f.id)}>
                    {tr("Try again")}
                  </button>
                )}
                {onRemove && (
                  <button type="button" className="nv-uploader__icon" aria-label={f.status === "uploading" ? tr("Cancel {name}", { name: f.name }) : tr("Remove {name}", { name: f.name })} onClick={() => onRemove(f.id)}>
                    <Icon name={f.status === "uploading" ? "close" : "trash"} />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
