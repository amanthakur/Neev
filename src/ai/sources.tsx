"use client";

import { useId, type ComponentProps } from "react";
import { cx } from "../lib/cx.ts";
import { Icon } from "../lib/icons.tsx";
import { Tooltip } from "../components/tooltip.tsx";
import type { Source } from "./types.ts";

/** A numbered citation inside an answer. It links to the source, and names it on hover and focus. */
export function Citation({ index, source }: { index: number; source: Source }) {
  const label = `Source ${index}: ${source.title}`;
  const inner = <span aria-hidden="true">{index}</span>;
  return (
    <Tooltip content={source.meta ? `${source.title}, ${source.meta}` : source.title}>
      {source.url ? (
        <a className="nv-cite" href={source.url} target="_blank" rel="noreferrer" aria-label={label}>
          {inner}
        </a>
      ) : (
        <span className="nv-cite" role="note" tabIndex={0} aria-label={label}>
          {inner}
        </span>
      )}
    </Tooltip>
  );
}

function Highlighted({ text, mark }: { text: string; mark?: string }) {
  if (!mark) return <>{text}</>;
  const at = text.toLowerCase().indexOf(mark.toLowerCase());
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + mark.length)}</mark>
      {text.slice(at + mark.length)}
    </>
  );
}

/** Where an answer came from, numbered to match its citations, with the supporting words highlighted.
 *  People can check any claim in one click. */
export function SourceList({ sources, label = "Sources", className, ...props }: ComponentProps<"section"> & { sources: Source[]; label?: string }) {
  const id = useId();
  if (!sources.length) return null;
  return (
    <section className={cx("nv-sources", className)} aria-labelledby={id} {...props}>
      <p id={id} className="nv-sources__label">
        {label} <span>{sources.length}</span>
      </p>
      <ol>
        {sources.map((s) => (
          <li key={s.id} className="nv-source">
            <div className="nv-source__head">
              <Icon name="doc" />
              {s.url ? (
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.title}
                </a>
              ) : (
                <strong>{s.title}</strong>
              )}
              {s.meta && <span className="nv-source__meta">{s.meta}</span>}
            </div>
            {s.excerpt && (
              <blockquote>
                <Highlighted text={s.excerpt} mark={s.highlight} />
              </blockquote>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
