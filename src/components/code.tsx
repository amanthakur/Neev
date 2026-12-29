"use client";

import { useState, type ComponentProps } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { Icon } from "../lib/icons.tsx";

/** A short piece of code inside a sentence, like a file name or a command. */
export function Code({ className, ...props }: ComponentProps<"code">) {
  return <code className={cx("nv-code-inline", className)} {...props} />;
}

/** Reads "2-4,7" into a set of line numbers. */
function parseLines(spec?: string | number[]) {
  const out = new Set<number>();
  if (!spec) return out;
  if (Array.isArray(spec)) {
    spec.forEach((n) => out.add(n));
    return out;
  }
  for (const part of spec.split(",")) {
    const [a, b] = part.split("-").map((x) => Number(x.trim()));
    if (!a) continue;
    for (let n = a; n <= (b || a); n++) out.add(n);
  }
  return out;
}

export type CodeBlockProps = {
  code: string;
  /** Shown in the bar, like "tsx" or "bash". */
  language?: string;
  /** A title in the bar instead of the language, like a file name. */
  title?: string;
  showLineNumbers?: boolean;
  /** Lines to highlight: "2-4,7" or [2, 3, 4, 7]. */
  highlight?: string | number[];
  /** Wraps long lines instead of scrolling sideways. */
  wrap?: boolean;
  /** Hides the copy button. */
  hideCopy?: boolean;
  className?: string;
};

/** A block of code with a copy button, optional line numbers and highlighted lines. It shows code
 *  as text, with no colouring, so it is safe for any input. */
export function CodeBlock({ code, language, title, showLineNumbers, highlight, wrap, hideCopy, className }: CodeBlockProps) {
  const tr = useLabels();
  const [copied, setCopied] = useState(false);
  const marked = parseLines(highlight);
  const lines = code.replace(/\n$/, "").split("\n");
  const lined = showLineNumbers || marked.size > 0;
  return (
    <div className={cx("nv-code", className)} data-wrap={wrap ? "" : undefined}>
      <div className="nv-code__bar">
        <span>{title ?? (language || "code")}</span>
        {!hideCopy && (
          <button
            type="button"
            className="nv-code__copy"
            onClick={async () => {
              await navigator.clipboard?.writeText(code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            <Icon name={copied ? "check" : "copy"} />
            <span aria-live="polite">{copied ? tr("Copied") : tr("Copy")}</span>
          </button>
        )}
      </div>
      <pre tabIndex={0} aria-label={title ?? (language ? tr("{language} code", { language }) : tr("Code"))}>
        {lined ? (
          <code className="nv-code__lines" data-numbers={showLineNumbers ? "" : undefined}>
            {lines.map((l, i) => (
              <span key={i} className="nv-code__line" data-marked={marked.has(i + 1) ? "" : undefined}>
                {showLineNumbers && (
                  <span className="nv-code__num" aria-hidden="true">
                    {i + 1}
                  </span>
                )}
                <span className="nv-code__text">{l || " "}</span>
                {"\n"}
              </span>
            ))}
          </code>
        ) : (
          <code>{code}</code>
        )}
      </pre>
    </div>
  );
}
