"use client";

import { useId, useState, type CSSProperties } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { _useWidth as useWidth } from "./chart.tsx";

const tone = (i: number) => `var(--nv-chart-${(i % 5) + 1})`;

function Caption({ id, title, description, hidden }: { id: string; title: string; description?: string; hidden?: boolean }) {
  return (
    <figcaption className={hidden ? "nv-sr-only" : "nv-chart__caption"}>
      <span id={`${id}-t`} className="nv-chart__title">
        {title}
      </span>
      {description && (
        <span id={`${id}-d`} className="nv-chart__description">
          {description}
        </span>
      )}
    </figcaption>
  );
}

/* ---------- Sankey ---------- */

export type SankeyNode = { id: string; label: string; color?: string };
export type SankeyLink = { source: string; target: string; value: number };

export type SankeyChartProps = {
  /** Hide the title and description visually when a card header already shows them. */
  hideCaption?: boolean;
  nodes: SankeyNode[];
  /** Flows from one node to another. Nodes are placed in columns by how far they are from a start. */
  links: SankeyLink[];
  title: string;
  /** The takeaway in one sentence. */
  description?: string;
  format?: (value: number) => string;
  height?: number;
  className?: string;
};

type Placed = SankeyNode & { col: number; value: number; x: number; y: number; h: number; color: string };

/** How an amount splits and flows between stages: traffic to sign-ups, money in to money out.
 *  Every flow is also listed in a table for screen readers. */
export function SankeyChart({ hideCaption, nodes, links, title, description, format = (v) => v.toLocaleString(), height = 320, className }: SankeyChartProps) {
  const tr = useLabels();
  const id = useId();
  const [ref, width] = useWidth();
  const [hover, setHover] = useState<number | null>(null);

  // Column = longest path from a node with no incoming flow.
  const col = new Map<string, number>(nodes.map((n) => [n.id, 0]));
  for (let pass = 0; pass < nodes.length; pass++) {
    for (const l of links) col.set(l.target, Math.max(col.get(l.target) ?? 0, (col.get(l.source) ?? 0) + 1));
  }
  const cols = Math.max(0, ...col.values()) + 1;
  const sum = (ls: SankeyLink[]) => ls.reduce((t, l) => t + l.value, 0);
  const valueOf = (n: string) => Math.max(sum(links.filter((l) => l.source === n)), sum(links.filter((l) => l.target === n)));

  const nodeW = 12;
  const gap = 14;
  const inner = Math.max(1, width - nodeW);
  const columns = Array.from({ length: cols }, (_, c) => nodes.filter((n) => col.get(n.id) === c));
  const scale = Math.min(...columns.map((list) => (height - gap * Math.max(0, list.length - 1)) / Math.max(1, list.reduce((t, n) => t + valueOf(n.id), 0))));
  const placed = new Map<string, Placed>();
  columns.forEach((list, c) => {
    const total = list.reduce((t, n) => t + valueOf(n.id) * scale, 0) + gap * Math.max(0, list.length - 1);
    let y = (height - total) / 2;
    for (const n of list) {
      const h = Math.max(2, valueOf(n.id) * scale);
      placed.set(n.id, { ...n, col: c, value: valueOf(n.id), x: cols < 2 ? 0 : (c / (cols - 1)) * inner, y, h, color: n.color ?? tone(nodes.indexOf(n)) });
      y += h + gap;
    }
  });

  // Where each flow leaves its source and enters its target, stacked in order.
  const outY = new Map<string, number>();
  const inY = new Map<string, number>();
  const bands = links.map((l) => {
    const s = placed.get(l.source);
    const t = placed.get(l.target);
    if (!s || !t) return null;
    const w = l.value * scale;
    const y0 = s.y + (outY.get(s.id) ?? 0);
    const y1 = t.y + (inY.get(t.id) ?? 0);
    outY.set(s.id, (outY.get(s.id) ?? 0) + w);
    inY.set(t.id, (inY.get(t.id) ?? 0) + w);
    const x0 = s.x + nodeW;
    const x1 = t.x;
    const mid = (x0 + x1) / 2;
    const d = `M${x0} ${y0} C${mid} ${y0} ${mid} ${y1} ${x1} ${y1} L${x1} ${y1 + w} C${mid} ${y1 + w} ${mid} ${y0 + w} ${x0} ${y0 + w} Z`;
    return { d, color: s.color, label: tr("{from} to {to}: {amount}", { from: s.label, to: t.label, amount: format(l.value) }) };
  });

  return (
    <figure className={cx("nv-sankey", className)} aria-labelledby={`${id}-t`} aria-describedby={description ? `${id}-d` : undefined}>
      <Caption id={id} title={title} description={description} hidden={hideCaption} />
      <div ref={ref} className="nv-sankey__plot" style={{ height }}>
        {width > 0 && (
          <svg width={width} height={height} aria-hidden="true">
            {bands.map((b, i) =>
              b ? (
                <path key={i} d={b.d} fill={b.color} className="nv-sankey__link" data-dim={hover !== null && hover !== i ? "" : undefined} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
                  <title>{b.label}</title>
                </path>
              ) : null,
            )}
            {[...placed.values()].map((n) => {
              const right = n.col < cols - 1;
              return (
                <g key={n.id}>
                  <rect x={n.x} y={n.y} width={nodeW} height={n.h} rx="3" fill={n.color} />
                  <text className="nv-sankey__label" x={right ? n.x + nodeW + 8 : n.x - 8} y={n.y + n.h / 2} dy="-0.2em" textAnchor={right ? "start" : "end"}>
                    {n.label}
                  </text>
                  <text className="nv-sankey__value" x={right ? n.x + nodeW + 8 : n.x - 8} y={n.y + n.h / 2} dy="1em" textAnchor={right ? "start" : "end"}>
                    {format(n.value)}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
        {hover !== null && bands[hover] && (
          <p className="nv-sankey__tip" aria-hidden="true">
            {bands[hover]!.label}
          </p>
        )}
      </div>
      <div className="nv-sr-only">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">{tr("From")}</th>
              <th scope="col">{tr("To")}</th>
              <th scope="col">{tr("Amount")}</th>
            </tr>
          </thead>
          <tbody>
            {links.map((l, i) => (
              <tr key={i}>
                <td>{placed.get(l.source)?.label ?? l.source}</td>
                <td>{placed.get(l.target)?.label ?? l.target}</td>
                <td>{format(l.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

/* ---------- Radial bar ---------- */

export type RadialBarChartProps = {
  /** Hide the title and description visually when a card header already shows them. */
  hideCaption?: boolean;
  /** Up to five parts, laid along a half circle in order. */
  data: { label: string; value: number; color?: string }[];
  title: string;
  description?: string;
  /** The full arc. Defaults to the sum of the values; set it to show “72 of 100 used”. */
  max?: number;
  /** The number under the arc. Defaults to the total. */
  centre?: string;
  /** The words under that number. */
  centreLabel?: string;
  format?: (value: number) => string;
  className?: string;
};

/** A half-circle meter split into parts: devices, plans, budget used. The legend gives every
 *  value, so nothing depends on colour or the arc. */
export function RadialBarChart({ hideCaption, data, title, description, max, centre, centreLabel, format = (v) => v.toLocaleString(), className }: RadialBarChartProps) {
  const id = useId();
  const total = data.reduce((t, d) => t + d.value, 0);
  const full = Math.max(max ?? total, total, 1);
  const r = 80;
  const len = Math.PI * r;
  const gapLen = data.length > 1 ? 3 : 0;
  const lengths = data.map((d) => (d.value / full) * len);
  const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <figure className={cx("nv-radial", className)} aria-labelledby={`${id}-t`} aria-describedby={description ? `${id}-d` : undefined}>
      <Caption id={id} title={title} description={description} hidden={hideCaption} />
      <div className="nv-radial__chart">
        <svg viewBox="0 0 200 110" aria-hidden="true">
          <path d={`M20 100 A${r} ${r} 0 0 1 180 100`} className="nv-radial__track" />
          {data.map((d, i) =>
            lengths[i] > 0 ? (
              <path
                key={d.label}
                d={`M20 100 A${r} ${r} 0 0 1 180 100`}
                className="nv-radial__part"
                stroke={d.color ?? tone(i)}
                strokeDasharray={`${Math.max(0.01, lengths[i] - gapLen)} ${len}`}
                strokeDashoffset={-starts[i]}
              />
            ) : null,
          )}
        </svg>
        <div className="nv-radial__centre" aria-hidden="true">
          <strong>{centre ?? format(total)}</strong>
          {centreLabel && <span>{centreLabel}</span>}
        </div>
      </div>
      <ul className="nv-radial__legend">
        {data.map((d, i) => (
          <li key={d.label}>
            <span className="nv-swatch" style={{ background: d.color ?? tone(i) }} aria-hidden="true" />
            <span className="nv-radial__label">{d.label}</span>
            <span className="nv-radial__value">
              {format(d.value)}
              <span className="nv-radial__share"> {Math.round((d.value / full) * 100)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/* ---------- Stage bars ---------- */

export type StageBarsProps = {
  /** Hide the title and description visually when a card header already shows them. */
  hideCaption?: boolean;
  /** The stages in order, like Lead, Qualified, Proposal, Won. */
  stages: { label: string; value: number; color?: string }[];
  title: string;
  description?: string;
  format?: (value: number) => string;
  /** What is counted, plural: “deals”. Used in the total. */
  unit?: string;
  className?: string;
};

/** One bar split by stage, with each stage's count and share below. For a pipeline, a queue or a
 *  status mix where the parts add up to a whole. */
export function StageBars({ hideCaption, stages, title, description, format = (v) => v.toLocaleString(), unit, className }: StageBarsProps) {
  const id = useId();
  const total = stages.reduce((t, s) => t + s.value, 0) || 1;
  return (
    <figure className={cx("nv-stage-bars", className)} aria-labelledby={`${id}-t`} aria-describedby={description ? `${id}-d` : undefined}>
      <Caption id={id} title={title} description={description} hidden={hideCaption} />
      <p className="nv-stage-bars__total">
        <strong>{format(stages.reduce((t, s) => t + s.value, 0))}</strong>
        {unit && ` ${unit}`}
      </p>
      <div className="nv-stage-bars__bar" aria-hidden="true">
        {stages.map((s, i) =>
          s.value > 0 ? <span key={s.label} style={{ "--w": `${(s.value / total) * 100}%`, background: s.color ?? tone(i) } as CSSProperties} /> : null,
        )}
      </div>
      <ol className="nv-stage-bars__list">
        {stages.map((s, i) => (
          <li key={s.label}>
            <span className="nv-swatch" style={{ background: s.color ?? tone(i) }} aria-hidden="true" />
            <span className="nv-stage-bars__label">{s.label}</span>
            <span className="nv-stage-bars__value">{format(s.value)}</span>
            <span className="nv-stage-bars__share">{Math.round((s.value / total) * 100)}%</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
