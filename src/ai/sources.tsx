"use client";

import { useId, useState, type ComponentProps } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useHeightMotion } from "../lib/motion.ts";
import { Icon } from "../lib/icons.tsx";
import { Tooltip } from "../components/tooltip.tsx";
import type { Source } from "./types.ts";

/** A numbered citation inside an answer. It links to the source, and names it on hover and focus. */
export function Citation({ index, source }: { index: number; source: Source }) {
  const tr = useLabels();
  const label = tr("Source {index}: {title}", { index, title: source.title });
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
export function SourceList({ sources, label: labelProp, folded, className, ...props }: ComponentProps<"section"> & { sources: Source[]; label?: string; /** Start as one line, “3 sources”, that opens. Good under an answer in a chat. */ folded?: boolean }) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Sources") : labelProp;
  const id = useId();
  const [open, setOpen] = useState(!folded);
  const fold = useHeightMotion<HTMLElement>(open);
  if (!sources.length) return null;
  return (
    <section ref={fold} className={cx("nv-sources", className)} aria-labelledby={id} {...props}>
      {folded ? (
        <button type="button" id={id} className="nv-sources__fold" aria-expanded={open} aria-controls={`${id}-l`} onClick={() => setOpen(!open)}>
          {sources.length} {sources.length === 1 ? "source" : "sources"}
          <Icon name="chevron-right" />
        </button>
      ) : (
        <p id={id} className="nv-sources__label">
          {label}
        </p>
      )}
      <ol id={`${id}-l`} hidden={!open}>
        {sources.map((s, i) => (
          <li key={s.id} className="nv-source">
            <span className="nv-source__no" aria-hidden="true">
              {i + 1}
            </span>
            <div>
              {s.url ? (
                <a className="nv-source__title" href={s.url} target="_blank" rel="noreferrer">
                  {s.title}
                </a>
              ) : (
                <strong className="nv-source__title">{s.title}</strong>
              )}
              {s.meta && <span className="nv-source__meta">{s.meta}</span>}
              {s.excerpt && (
                <blockquote>
                  <Highlighted text={s.excerpt} mark={s.highlight} />
                </blockquote>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
