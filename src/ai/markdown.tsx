"use client";

import { useState, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { Icon } from "../lib/icons.tsx";
import type { Source } from "./types.ts";
import { Citation } from "./sources.tsx";

/** A code block with its language and a copy button. */
export function CodeBlock({ code, language, className }: { code: string; language?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={cx("nv-code", className)}>
      <div className="nv-code__bar">
        <span>{language || "code"}</span>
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
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

const SAFE_URL = /^(https?:|mailto:|\/|#)/i;

/** Inline marks: `code`, **bold**, *italic*, [links](https://…) and citations like [1]. */
function inline(text: string, sources: Source[] | undefined, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*|_[^_\s][^_]*_)|(\[[^\]]+\]\([^)\s]+\))|(\[\d+\])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const token = m[0];
    const k = `${key}-${n++}`;
    if (m[1]) out.push(<code key={k}>{token.slice(1, -1)}</code>);
    else if (m[2]) out.push(<strong key={k}>{inline(token.slice(2, -2), sources, k)}</strong>);
    else if (m[3]) out.push(<em key={k}>{inline(token.slice(1, -1), sources, k)}</em>);
    else if (m[4]) {
      const [, label, href] = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/) ?? [];
      out.push(
        SAFE_URL.test(href) ? (
          <a key={k} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
            {label}
          </a>
        ) : (
          label
        ),
      );
    } else if (m[5]) {
      const index = Number(token.slice(1, -1));
      const source = sources?.[index - 1];
      out.push(source ? <Citation key={k} index={index} source={source} /> : token);
    }
    last = m.index + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type Block =
  | { kind: "p" | "quote"; text: string }
  | { kind: "h"; level: number; text: string }
  | { kind: "ul" | "ol"; items: string[] }
  | { kind: "code"; lang: string; text: string }
  | { kind: "table"; head: string[]; align: ("left" | "center" | "right" | undefined)[]; rows: string[][] }
  | { kind: "hr" };

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
const isDivider = (row: string | undefined) => !!row && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(row);

function parse(src: string): Block[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const fence = line.match(/^\s*```(\S*)/);
    if (fence) {
      const body: string[] = [];
      i++;
      // A fence still being streamed has no end yet: show what has arrived.
      while (i < lines.length && !/^\s*```/.test(lines[i])) body.push(lines[i++]);
      i++;
      blocks.push({ kind: "code", lang: fence[1], text: body.join("\n") });
      continue;
    }
    if (!line.trim()) {
      i++;
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      blocks.push({ kind: "h", level: heading[1].length, text: heading[2] });
      i++;
      continue;
    }
    if (/^\s*([-*_])\s*\1\s*\1[\s\-*_]*$/.test(line)) {
      blocks.push({ kind: "hr" });
      i++;
      continue;
    }
    const list = line.match(/^\s*([-*+]|\d+[.)])\s+/);
    if (list) {
      const ordered = /\d/.test(list[1]);
      const items: string[] = [];
      while (i < lines.length) {
        const item = lines[i].match(/^\s*([-*+]|\d+[.)])\s+(.*)$/);
        if (item && /\d/.test(item[1]) === ordered) items.push(item[2]);
        else if (lines[i].trim() && /^\s{2,}/.test(lines[i]) && items.length) items[items.length - 1] += " " + lines[i].trim();
        else break;
        i++;
      }
      blocks.push({ kind: ordered ? "ol" : "ul", items });
      continue;
    }
    if (/^\s*>/.test(line)) {
      const body: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) body.push(lines[i++].replace(/^\s*>\s?/, ""));
      blocks.push({ kind: "quote", text: body.join("\n") });
      continue;
    }
    // A table: a row of cells, then a divider like | --- | :--: |.
    if (line.includes("|") && isDivider(lines[i + 1])) {
      const head = cells(line);
      const align = cells(lines[i + 1]).map((c) => (c.startsWith(":") && c.endsWith(":") ? "center" : c.endsWith(":") ? "right" : c.startsWith(":") ? "left" : undefined));
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) rows.push(cells(lines[i++]));
      blocks.push({ kind: "table", head, align, rows });
      continue;
    }
    const body: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^\s*(```|#{1,4}\s|>|([-*+]|\d+[.)])\s)/.test(lines[i]) && !(lines[i].includes("|") && isDivider(lines[i + 1]))) body.push(lines[i++]);
    blocks.push({ kind: "p", text: body.join(" ") });
  }
  return blocks;
}

export type MarkdownProps = {
  /** Markdown from the model. Raw HTML is shown as text and never run. */
  children: string;
  /** Turns [1], [2]… into citations that point at these sources. */
  sources?: Source[];
  className?: string;
};

/** Renders an AI answer: paragraphs, headings, lists, quotes, tables, code blocks with copy, links and
 *  citations. It builds React elements, never HTML, so model output cannot run script. */
export function Markdown({ children, sources, className }: MarkdownProps) {
  return (
    <div className={cx("nv-markdown", className)}>
      {parse(children).map((b, i) => {
        const k = `b${i}`;
        switch (b.kind) {
          case "code":
            return <CodeBlock key={k} code={b.text} language={b.lang} />;
          case "h": {
            const H = `h${Math.min(6, b.level + 2)}` as "h3";
            return <H key={k}>{inline(b.text, sources, k)}</H>;
          }
          case "ul":
          case "ol": {
            const L = b.kind;
            return (
              <L key={k}>
                {b.items.map((item, j) => (
                  <li key={j}>{inline(item, sources, `${k}-${j}`)}</li>
                ))}
              </L>
            );
          }
          case "quote":
            return (
              <blockquote key={k}>
                {b.text
                  .split(/\n\s*\n/)
                  .filter((t) => t.trim())
                  .map((t, j) => (
                    <p key={j}>{inline(t.replace(/\n/g, " "), sources, `${k}-${j}`)}</p>
                  ))}
              </blockquote>
            );
          case "table":
            return (
              <div key={k} className="nv-markdown__table" tabIndex={0} role="region" aria-label="Table">
                <table>
                  <thead>
                    <tr>
                      {b.head.map((h, j) => (
                        <th key={j} scope="col" style={{ textAlign: b.align[j] }}>
                          {inline(h, sources, `${k}-h${j}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, ri) => (
                      <tr key={ri}>
                        {b.head.map((_, j) => (
                          <td key={j} style={{ textAlign: b.align[j] }}>
                            {inline(r[j] ?? "", sources, `${k}-${ri}-${j}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "hr":
            return <hr key={k} />;
          default:
            return <p key={k}>{inline(b.text, sources, k)}</p>;
        }
      })}
    </div>
  );
}

