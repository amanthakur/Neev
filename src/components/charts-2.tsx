"use client";

import { useId, useState, type CSSProperties, type PointerEvent } from "react";
import { curve } from "../lib/curve.ts";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { _ChartFrame as ChartFrame, _colorOf as colorOf, _num as num, _PAD as PAD, _yAxis as yAxis, type _Common as Common, type _Datum as Datum } from "./chart.tsx";

const nearest = (e: PointerEvent<SVGSVGElement>, left: number, w: number, n: number) => {
  const r = e.currentTarget.getBoundingClientRect();
  return Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left - left) / w) * (n - 1))));
};

/* ---------- Area chart ---------- */

export type AreaChartProps<T extends Datum> = Common<T> & {
  /** Stack the series on top of each other, so the top edge is the total. */
  stacked?: boolean;
};

/** Amounts over time as filled areas. Stacked, it shows how the parts make up the total. */
export function AreaChart<T extends Datum>(props: AreaChartProps<T>) {
  const { data, series, stacked = true, format = (v: number) => v.toLocaleString(), formatAxis, height = 260 } = props;
  const [active, setActive] = useState<number | null>(null);
  const gid = useId();
  const axisFmt = formatAxis ?? format;
  const tops = data.map((d) => (stacked ? series.reduce((t, s) => t + num(d[s.key]), 0) : Math.max(...series.map((s) => num(d[s.key])))));
  const { top, values, left } = yAxis(Math.max(0, ...tops), 4, axisFmt);
  // Running totals per point, so each layer sits on the one before it.
  const bases = data.map((d) => series.reduce<number[]>((acc, s, i) => [...acc, (acc[i] ?? 0) + (stacked ? num(d[s.key]) : 0)], [0]));
  return (
    <ChartFrame {...props} format={format} height={height} active={active} setActive={setActive}>
      {(width) => {
        const w = Math.max(1, width - left - PAD.right);
        const h = height - PAD.top - PAD.bottom;
        const X = (i: number) => left + (data.length < 2 ? w / 2 : (i / (data.length - 1)) * w);
        const Y = (v: number) => PAD.top + h - (v / top) * h;
        const every = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(w / 56))));
        const svg = (
          <svg width={width} height={height} aria-hidden="true" onPointerMove={(e) => setActive(nearest(e, left, w, data.length))} onPointerLeave={() => setActive(null)}>
            <defs>
              {series.map((s, si) => (
                <linearGradient key={s.key} id={`${gid}-${si}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colorOf(s, si)} stopOpacity={stacked ? 0.32 : 0.12} />
                  <stop offset="100%" stopColor={colorOf(s, si)} stopOpacity={stacked ? 0.18 : 0} />
                </linearGradient>
              ))}
            </defs>
            {values.map((v) => (
              <g key={v} className="nv-chart__grid">
                <line x1={left} x2={left + w} y1={Y(v)} y2={Y(v)} />
                <text x={left - 8} y={Y(v)} dy="0.32em" textAnchor="end">
                  {axisFmt(v)}
                </text>
              </g>
            ))}
            {data.map((d, i) =>
              (i % every === 0 && data.length - 1 - i >= every) || i === data.length - 1 ? (
                <text key={i} className="nv-chart__x" x={X(i)} y={height - 8} textAnchor="middle">
                  {String(d[props.x])}
                </text>
              ) : null,
            )}
            {series.map((s, si) => {
              const lo = data.map((_, i) => (stacked ? bases[i][si] : 0));
              const hi = data.map((d, i) => lo[i] + num(d[s.key]));
              const upper = curve(hi.map((v, i) => [X(i), Y(v)] as const));
              const lower = curve(lo.map((v, i) => [X(i), Y(v)] as const).reverse()).replace("M", "L");
              return (
                <g key={s.key}>
                  <path d={`${upper} ${lower} Z`} fill={`url(#${gid}-${si})`} />
                  <path className="nv-chart__line" d={upper} stroke={colorOf(s, si)} />
                </g>
              );
            })}
            {active !== null && (
              <>
                <line className="nv-chart__cursor" x1={X(active)} x2={X(active)} y1={PAD.top} y2={PAD.top + h} />
                {series.map((s, si) => (
                  <circle key={s.key} className="nv-chart__dot" cx={X(active)} cy={Y((stacked ? bases[active][si] : 0) + num(data[active][s.key]))} r="4" fill={colorOf(s, si)} />
                ))}
              </>
            )}
          </svg>
        );
        return { svg, tipX: active !== null ? X(active) : 0, tipY: PAD.top };
      }}
    </ChartFrame>
  );
}

/* ---------- Combo chart ---------- */

export type ComboChartProps<T extends Datum> = Common<T> & {
  /** Keys of the series drawn as a line over the bars, like a target or an average. */
  lines: string[];
};

/** Bars for amounts with a line on top, like monthly orders against a target. */
export function ComboChart<T extends Datum>(props: ComboChartProps<T>) {
  const { data, series, lines, format = (v: number) => v.toLocaleString(), formatAxis, height = 260 } = props;
  const [active, setActive] = useState<number | null>(null);
  const axisFmt = formatAxis ?? format;
  const max = Math.max(0, ...data.flatMap((d) => series.map((s) => num(d[s.key]))));
  const { top, values, left } = yAxis(max, 4, axisFmt);
  const bars = series.filter((s) => !lines.includes(s.key));
  const n = data.length;
  return (
    <ChartFrame {...props} format={format} height={height} active={active} setActive={setActive}>
      {(width) => {
        const w = Math.max(1, width - left - PAD.right);
        const h = height - PAD.top - PAD.bottom;
        const band = w / n;
        const bar = Math.max(3, Math.min(32, (band * 0.64) / Math.max(1, bars.length)));
        const Y = (v: number) => PAD.top + h - (v / top) * h;
        const cx = (i: number) => left + i * band + band / 2;
        const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(w / 56))));
        const svg = (
          <svg
            width={width}
            height={height}
            aria-hidden="true"
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setActive(Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left - left) / band))));
            }}
            onPointerLeave={() => setActive(null)}
          >
            {values.map((v) => (
              <g key={v} className="nv-chart__grid">
                <line x1={left} x2={left + w} y1={Y(v)} y2={Y(v)} />
                <text x={left - 8} y={Y(v)} dy="0.32em" textAnchor="end">
                  {axisFmt(v)}
                </text>
              </g>
            ))}
            {data.map((d, i) => (
              <g key={i} className="nv-chart__band" data-active={active === i || undefined}>
                <rect className="nv-chart__hover" x={left + i * band} y={PAD.top} width={band} height={h} />
                {bars.map((s, bi) => {
                  const v = num(d[s.key]);
                  const x0 = cx(i) - (bar * bars.length) / 2 + bi * bar;
                  return <rect key={s.key} className="nv-chart__bar" x={x0 + 1} y={Y(v)} width={Math.max(1, bar - 2)} height={Math.max(0, Y(0) - Y(v))} rx={Math.min(5, bar / 3)} fill={colorOf(s, series.indexOf(s))} />;
                })}
                {((i % every === 0 && n - 1 - i >= every) || i === n - 1) && (
                  <text className="nv-chart__x" x={cx(i)} y={height - 8} textAnchor="middle">
                    {String(d[props.x])}
                  </text>
                )}
              </g>
            ))}
            {series
              .filter((s) => lines.includes(s.key))
              .map((s) => {
                const si = series.indexOf(s);
                const path = curve(data.map((d, i) => [cx(i), Y(num(d[s.key]))] as const));
                return (
                  <g key={s.key}>
                    <path className="nv-chart__line" d={path} stroke={colorOf(s, si)} strokeDasharray={s.dashed ? "5 5" : undefined} />
                    {data.map((d, i) => (
                      <circle key={i} cx={cx(i)} cy={Y(num(d[s.key]))} r={active === i ? 4.5 : 3} fill="var(--nv-surface)" stroke={colorOf(s, si)} strokeWidth="2" />
                    ))}
                  </g>
                );
              })}
          </svg>
        );
        return { svg, tipX: active !== null ? cx(active) : 0, tipY: PAD.top };
      }}
    </ChartFrame>
  );
}

/* ---------- Scatter chart ---------- */

export type ScatterChartProps<T extends Datum> = Omit<Common<T>, "series"> & {
  /** The field on the vertical axis. */
  y: keyof T & string;
  xLabel: string;
  yLabel: string;
  /** A field that groups points by colour, like "channel". */
  group?: keyof T & string;
  /** Formats x values. */
  formatX?: (value: number) => string;
};

/** How two numbers relate, one dot per item: price against units sold, say. */
export function ScatterChart<T extends Datum>(props: ScatterChartProps<T>) {
  const tr = useLabels();
  const { data, x, y, xLabel, yLabel, group, format = (v: number) => v.toLocaleString(), formatX = (v: number) => v.toLocaleString(), height = 280 } = props;
  const [active, setActive] = useState<number | null>(null);
  // Read points from left to right with the keyboard.
  const sorted = [...data].sort((a, b) => num(a[x]) - num(b[x]));
  const groups = group ? [...new Set(sorted.map((d) => String(d[group])))] : [yLabel];
  const series = [{ key: y, label: yLabel }];
  const { top: yTop, values: yVals, left } = yAxis(Math.max(0, ...sorted.map((d) => num(d[y]))), 4, format);
  const xs = yAxis(Math.max(0, ...sorted.map((d) => num(d[x]))), 5, formatX);
  const labelled = sorted.map((d) => ({ ...d, __x: `${xLabel} ${formatX(num(d[x]))}${group ? `, ${String(d[group])}` : ""}` })) as (T & { __x: string })[];
  return (
    <div className="nv-scatter">
      <ChartFrame {...props} data={labelled} x={"__x" as keyof (T & { __x: string }) & string} series={series} format={format} height={height} active={active} setActive={setActive}>
        {(width) => {
          const w = Math.max(1, width - left - PAD.right);
          const h = height - PAD.top - PAD.bottom;
          const X = (v: number) => left + (v / xs.top) * w;
          const Y = (v: number) => PAD.top + h - (v / yTop) * h;
          const svg = (
            <svg
              width={width}
              height={height}
              aria-hidden="true"
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const px = e.clientX - r.left;
                const py = e.clientY - r.top;
                let best = 0;
                let dist = Infinity;
                sorted.forEach((d, i) => {
                  const dd = (X(num(d[x])) - px) ** 2 + (Y(num(d[y])) - py) ** 2;
                  if (dd < dist) [best, dist] = [i, dd];
                });
                setActive(dist < 900 ? best : null);
              }}
              onPointerLeave={() => setActive(null)}
            >
              {yVals.map((v) => (
                <g key={v} className="nv-chart__grid">
                  <line x1={left} x2={left + w} y1={Y(v)} y2={Y(v)} />
                  <text x={left - 8} y={Y(v)} dy="0.32em" textAnchor="end">
                    {format(v)}
                  </text>
                </g>
              ))}
              {xs.values.map((v) => (
                <text key={v} className="nv-chart__x" x={X(v)} y={height - 8} textAnchor="middle">
                  {formatX(v)}
                </text>
              ))}
              {sorted.map((d, i) => {
                const gi = groups.indexOf(group ? String(d[group]) : yLabel);
                return (
                  <circle
                    key={i}
                    className="nv-scatter__dot"
                    cx={X(num(d[x]))}
                    cy={Y(num(d[y]))}
                    r={active === i ? 6 : 4.5}
                    fill={`var(--nv-chart-${(gi % 5) + 1})`}
                    data-active={active === i || undefined}
                  />
                );
              })}
            </svg>
          );
          return { svg, tipX: active !== null ? X(num(sorted[active][x])) : 0, tipY: active !== null ? Math.max(PAD.top, Y(num(sorted[active][y])) - 64) : 0 };
        }}
      </ChartFrame>
      {group && (
        <ul className="nv-chart__legend" aria-hidden="true">
          {groups.map((g, i) => (
            <li key={g}>
              <i style={{ background: `var(--nv-chart-${(i % 5) + 1})` }} />
              {g}
            </li>
          ))}
        </ul>
      )}
      <p className="nv-scatter__axes" aria-hidden="true">
        {tr("Across:")} {xLabel}{tr(". Up:")} {yLabel}.
      </p>
    </div>
  );
}

/* ---------- Radar chart ---------- */

export type RadarChartProps<T extends Datum> = Common<T> & {
  /** The highest value on every spoke. Defaults to the largest value. */
  max?: number;
};

/** Several measures around a circle, to compare a profile at a glance: how two products score on
 *  price, speed, support and so on. Best with 4 to 8 spokes. */
export function RadarChart<T extends Datum>(props: RadarChartProps<T>) {
  const { data, series, format = (v: number) => v.toLocaleString(), height = 300 } = props;
  const [active, setActive] = useState<number | null>(null);
  const max = props.max ?? Math.max(1, ...data.flatMap((d) => series.map((s) => num(d[s.key]))));
  const n = data.length;
  return (
    <ChartFrame {...props} format={format} height={height} active={active} setActive={setActive}>
      {(width) => {
        const r = Math.min(width, height) / 2 - 36;
        const c = { x: width / 2, y: height / 2 };
        const at = (i: number, v: number) => {
          const a = (Math.PI * 2 * i) / n - Math.PI / 2;
          return { x: c.x + Math.cos(a) * r * (v / max), y: c.y + Math.sin(a) * r * (v / max) };
        };
        const ring = (f: number) => data.map((_, i) => at(i, max * f)).map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") + " Z";
        const svg = (
          <svg
            width={width}
            height={height}
            aria-hidden="true"
            onPointerMove={(e) => {
              const b = e.currentTarget.getBoundingClientRect();
              const a = Math.atan2(e.clientY - b.top - c.y, e.clientX - b.left - c.x) + Math.PI / 2;
              setActive(((Math.round((a / (Math.PI * 2)) * n) % n) + n) % n);
            }}
            onPointerLeave={() => setActive(null)}
          >
            {[0.25, 0.5, 0.75, 1].map((f) => (
              <path key={f} d={ring(f)} className="nv-radar__ring" />
            ))}
            {data.map((d, i) => {
              const end = at(i, max);
              const lab = at(i, max * 1.16);
              return (
                <g key={i} data-active={active === i || undefined} className="nv-radar__spoke">
                  <line x1={c.x} y1={c.y} x2={end.x} y2={end.y} />
                  <text x={lab.x} y={lab.y} dy="0.32em" textAnchor={Math.abs(lab.x - c.x) < 4 ? "middle" : lab.x > c.x ? "start" : "end"} className="nv-chart__x">
                    {String(d[props.x])}
                  </text>
                </g>
              );
            })}
            {series.map((s, si) => {
              const pts = data.map((d, i) => at(i, num(d[s.key])));
              return (
                <g key={s.key}>
                  <path d={pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") + " Z"} fill={colorOf(s, si)} fillOpacity="0.14" stroke={colorOf(s, si)} strokeWidth="2" strokeLinejoin="round" />
                  {active !== null && <circle cx={pts[active].x} cy={pts[active].y} r="4" fill={colorOf(s, si)} />}
                </g>
              );
            })}
          </svg>
        );
        const tip = active !== null ? at(active, max * 0.5) : { x: 0, y: 0 };
        return { svg, tipX: tip.x, tipY: Math.max(PAD.top, tip.y - 40) };
      }}
    </ChartFrame>
  );
}

/* ---------- Bar list ---------- */

export type BarListItem = { label: string; value: number; href?: string; icon?: string };

export type BarListProps = {
  items: BarListItem[];
  /** Names the list: “Top pages”. */
  title: string;
  /** The heading over the values column: “Visits”. */
  valueLabel?: string;
  format?: (value: number) => string;
  /** Show the share of the total after each value. */
  showShare?: boolean;
  className?: string;
};

/** A ranked list with a bar behind each row: top pages, top products, top cities. Easier to read
 *  than a bar chart when the names are long. */
export function BarList({ items, title, valueLabel: valueLabelProp, format = (v) => v.toLocaleString(), showShare, className }: BarListProps) {
  const tr = useLabels();
  const valueLabel = valueLabelProp === undefined ? tr("Value") : valueLabelProp;
  const id = useId();
  const sorted = [...items].sort((a, b) => b.value - a.value);
  const max = Math.max(1, ...sorted.map((i) => i.value));
  const total = sorted.reduce((t, i) => t + i.value, 0) || 1;
  return (
    <figure className={cx("nv-barlist", className)} aria-labelledby={`${id}-t`}>
      <figcaption className="nv-barlist__head">
        <span id={`${id}-t`}>{title}</span>
        <span aria-hidden="true">{valueLabel}</span>
      </figcaption>
      <ol className="nv-barlist__list">
        {sorted.map((item) => {
          const text = `${format(item.value)}${showShare ? `, ${Math.round((item.value / total) * 100)}%` : ""}`;
          const label = item.href ? <a href={item.href}>{item.label}</a> : item.label;
          return (
            <li key={item.label} style={{ "--w": `${(item.value / max) * 100}%` } as CSSProperties}>
              <span className="nv-barlist__label">{label}</span>
              <span className="nv-barlist__value">
                <span className="nv-sr-only">{valueLabel}: </span>
                {text}
              </span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

/* ---------- Funnel ---------- */

export type FunnelStage = { label: string; value: number };

export type FunnelChartProps = {
  stages: FunnelStage[];
  title: string;
  /** The takeaway in one sentence. */
  description?: string;
  format?: (value: number) => string;
  /** Hide the title and description when a heading already shows them. */
  hideCaption?: boolean;
  className?: string;
};

/** How many people make it through each step, like visits, carts and orders, with the drop between
 *  steps spelled out. */
export function FunnelChart({ stages, title, description, hideCaption, format = (v) => v.toLocaleString(), className }: FunnelChartProps) {
  const tr = useLabels();
  const id = useId();
  const first = stages[0]?.value || 1;
  return (
    <figure className={cx("nv-funnel", className)} aria-labelledby={`${id}-t`} aria-describedby={description ? `${id}-d` : undefined}>
      <figcaption className={hideCaption ? "nv-sr-only" : "nv-chart__caption"}>
        <span id={`${id}-t`} className="nv-chart__title">
          {title}
        </span>
        {description && (
          <span id={`${id}-d`} className="nv-chart__description">
            {description}
          </span>
        )}
      </figcaption>
      <ol className="nv-funnel__stages">
        {stages.map((s, i) => {
          const prev = stages[i - 1];
          const kept = prev ? (s.value / (prev.value || 1)) * 100 : 100;
          return (
            <li key={s.label} style={{ "--w": `${Math.max(4, (s.value / first) * 100)}%`, "--i": i } as CSSProperties}>
              <div className="nv-funnel__row">
                <span className="nv-funnel__label">{s.label}</span>
                <span className="nv-funnel__value">{format(s.value)}</span>
              </div>
              <div className="nv-funnel__bar" aria-hidden="true">
                <span />
              </div>
              <span className="nv-funnel__rate">{prev ? tr("{percent}% of the step before", { percent: kept.toFixed(1) }) : tr("{percent}% start here", { percent: Math.round((s.value / first) * 100) })}</span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

/* ---------- Heatmap (contributions) ---------- */

export type HeatmapProps = {
  /** One entry per day: an ISO date and a count. Days not listed count as 0. */
  days: { date: string; value: number }[];
  title: string;
  /** What is counted, plural: “orders”. */
  unit?: string;
  /** First day shown. Defaults to the earliest date given. */
  from?: string;
  /** Last day shown. Defaults to the latest date given. */
  to?: string;
  locale?: string;
  className?: string;
};

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Activity per day across weeks, darker for busier days, like a contributions graph. Each cell
 *  says its date and count to screen readers, and the busiest day is named in the caption. */
export function Heatmap({ days, title, unit = "items", from, to, locale, className }: HeatmapProps) {
  const tr = useLabels();
  const id = useId();
  const map = new Map(days.map((d) => [d.date, d.value]));
  const dates = days.map((d) => d.date).sort();
  const start = new Date(`${from ?? dates[0]}T00:00:00Z`);
  const end = new Date(`${to ?? dates[dates.length - 1]}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay()); // back to Sunday
  const weeks: Date[][] = [];
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    if (d.getUTCDay() === 0) weeks.push([]);
    weeks[weeks.length - 1].push(new Date(d));
  }
  const max = Math.max(1, ...days.map((d) => d.value));
  const level = (v: number) => (v <= 0 ? 0 : Math.min(4, Math.ceil((v / max) * 4)));
  const total = days.reduce((t, d) => t + d.value, 0);
  const busiest = days.reduce((a, b) => (b.value > a.value ? b : a), days[0] ?? { date: "", value: 0 });
  const fmt = (d: Date) => d.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const month = (d: Date) => d.toLocaleDateString(locale, { month: "short", timeZone: "UTC" });
  return (
    <figure className={cx("nv-heatmap", className)} aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`}>
      <figcaption className="nv-chart__caption">
        <span id={`${id}-t`} className="nv-chart__title">
          {title}
        </span>
        <span id={`${id}-d`} className="nv-chart__description">
          {total.toLocaleString()} {unit} {tr("in total")}
          {busiest.date && busiest.value > 0 && tr(". Busiest: {date}, with {count}.", { date: fmt(new Date(`${busiest.date}T00:00:00Z`)), count: busiest.value.toLocaleString() })}
        </span>
      </figcaption>
      <div className="nv-heatmap__scroll" tabIndex={0} role="region" aria-label={title}>
        <div className="nv-heatmap__months" aria-hidden="true" style={{ "--weeks": weeks.length } as CSSProperties}>
          {weeks.map((w, i) => (
            <span key={i}>{w[0] && w[0].getUTCDate() <= 7 ? month(w[0]) : ""}</span>
          ))}
        </div>
        <div className="nv-heatmap__grid" style={{ "--weeks": weeks.length } as CSSProperties}>
          {weeks.flat().map((d) => {
            const key = iso(d);
            const v = map.get(key) ?? 0;
            const out = d > end || (from !== undefined && key < from);
            return (
              <span
                key={key}
                className="nv-heatmap__cell"
                data-level={out ? undefined : level(v)}
                data-out={out || undefined}
                style={{ gridRow: d.getUTCDay() + 1 }}
                title={out ? undefined : `${fmt(d)}: ${v.toLocaleString()} ${unit}`}
                role={out ? undefined : "img"}
                aria-label={out ? undefined : `${fmt(d)}: ${v.toLocaleString()} ${unit}`}
              />
            );
          })}
        </div>
      </div>
      <div className="nv-heatmap__key" aria-hidden="true">
        {tr("Less")}
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className="nv-heatmap__cell" data-level={l} />
        ))}
        {tr("More")}
      </div>
    </figure>
  );
}
