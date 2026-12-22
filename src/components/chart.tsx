"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useIsoLayoutEffect } from "../lib/hooks.ts";

export type Series = {
  key: string;
  label: string;
  /** Any CSS colour. Defaults to the chart tokens in order: var(--nv-chart-1), var(--nv-chart-2)… */
  color?: string;
  /** Draw a dashed line, for targets and forecasts. Line charts only. */
  dashed?: boolean;
};

type Datum = Record<string, unknown>;

type Common<T extends Datum> = {
  data: T[];
  /** The field that labels each point or bar, for example "month". */
  x: keyof T & string;
  series: Series[];
  /** Names the chart. */
  title: string;
  /** The takeaway in one sentence. Screen reader users hear it instead of seeing the picture. */
  description?: string;
  /** Hide the title and description visually when a card header already shows them. */
  hideCaption?: boolean;
  /** Formats values on the axis, in the tooltip and in the data table. */
  format?: (value: number) => string;
  /** Shorter format for axis labels. Defaults to `format`. */
  formatAxis?: (value: number) => string;
  height?: number;
  className?: string;
};

const colorOf = (s: Series, i: number) => s.color ?? `var(--nv-chart-${(i % 5) + 1})`;
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** The parts every chart shares: caption, legend, keyboard reading, tooltip and the data table. */
function ChartFrame<T extends Datum>({
  data,
  x,
  series,
  title,
  description,
  hideCaption,
  format = (v) => v.toLocaleString(),
  height,
  className,
  active,
  setActive,
  children,
}: Common<T> & {
  height: number;
  active: number | null;
  setActive: (i: number | null) => void;
  children: (width: number) => { svg: ReactNode; tipX: number; tipY: number } | null;
}) {
  const id = useId();
  const [ref, width] = useWidth();
  const drawn = width > 0 ? children(width) : null;
  const point = active !== null ? data[active] : undefined;
  const reading = point ? `${String(point[x])}: ${series.map((s) => `${s.label} ${format(num(point[s.key]))}`).join(", ")}` : "";

  const onKeyDown = (e: KeyboardEvent) => {
    const last = data.length - 1;
    const at = active ?? -1;
    const next = e.key === "ArrowRight" || e.key === "ArrowDown" ? Math.min(last, at + 1) : e.key === "ArrowLeft" || e.key === "ArrowUp" ? Math.max(0, at - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (e.key === "Escape") setActive(null);
    if (next === null) return;
    e.preventDefault();
    setActive(next);
  };

  return (
    <figure className={cx("nv-chart", className)} aria-labelledby={`${id}-t`} aria-describedby={description ? `${id}-d` : undefined}>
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
      <div
        ref={ref}
        className="nv-chart__plot"
        style={{ height }}
        tabIndex={0}
        role="group"
        aria-label={`${title}. Use the arrow keys to read each point.`}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
      >
        {drawn?.svg}
        {point && drawn && (
          <div className="nv-chart__tip" aria-hidden="true" style={{ left: drawn.tipX, top: drawn.tipY }} data-flip={drawn.tipX > width * 0.6 || undefined}>
            <p className="nv-chart__tip-title">{String(point[x])}</p>
            {series.map((s, i) => (
              <p key={s.key} className="nv-chart__tip-row">
                <i style={{ background: colorOf(s, i) }} />
                <span>{s.label}</span>
                <b>{format(num(point[s.key]))}</b>
              </p>
            ))}
          </div>
        )}
        <p className="nv-sr-only" aria-live="polite">
          {reading}
        </p>
      </div>
      {series.length > 1 && (
        <ul className="nv-chart__legend" aria-hidden="true">
          {series.map((s, i) => (
            <li key={s.key}>
              <i style={{ background: colorOf(s, i) }} data-dashed={s.dashed || undefined} />
              {s.label}
            </li>
          ))}
        </ul>
      )}
      <table className="nv-sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">{x}</th>
            {series.map((s) => (
              <th key={s.key} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((d, i) => (
            <tr key={i}>
              <th scope="row">{String(d[x])}</th>
              {series.map((s) => (
                <td key={s.key}>{format(num(d[s.key]))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

const PAD = { top: 12, right: 12, bottom: 28 };

/** Round steps (1, 2, 2.5 or 5 times a power of ten), as few as fit the data. */
function yAxis(max: number, target: number, fmt: (v: number) => string) {
  const raw = Math.max(max, 1) / target;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? 10 * pow;
  const count = Math.max(1, Math.ceil(max / step));
  const values = Array.from({ length: count + 1 }, (_, i) => step * i);
  const top = step * count;
  const left = Math.max(28, Math.max(...values.map((v) => fmt(v).length)) * 7 + 12);
  return { top, values, left };
}

export type LineChartProps<T extends Datum> = Common<T> & {
  /** Fill the area under the first series. */
  area?: boolean;
};

/** Values over time. Hover, tap or use the arrow keys to read each point. */
export function LineChart<T extends Datum>(props: LineChartProps<T>) {
  const { data, series, area = false, format = (v: number) => v.toLocaleString(), formatAxis, height = 260 } = props;
  const [active, setActive] = useState<number | null>(null);
  const gradient = useId();
  const axisFmt = formatAxis ?? format;
  const max = Math.max(0, ...data.flatMap((d) => series.map((s) => num(d[s.key]))));
  const { top, values, left } = yAxis(max, 4, axisFmt);

  return (
    <ChartFrame {...props} format={format} height={height} active={active} setActive={setActive}>
      {(width) => {
        const w = Math.max(1, width - left - PAD.right);
        const h = height - PAD.top - PAD.bottom;
        const X = (i: number) => left + (data.length < 2 ? w / 2 : (i / (data.length - 1)) * w);
        const Y = (v: number) => PAD.top + h - (v / top) * h;
        const pick = (e: PointerEvent<SVGSVGElement>) => {
          const r = e.currentTarget.getBoundingClientRect();
          const i = Math.round(((e.clientX - r.left - left) / w) * (data.length - 1));
          setActive(Math.max(0, Math.min(data.length - 1, i)));
        };
        const every = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(w / 56))));
        const svg = (
          <svg width={width} height={height} aria-hidden="true" onPointerMove={pick} onPointerLeave={() => setActive(null)}>
            {area && (
              <defs>
                <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colorOf(series[0], 0)} stopOpacity="0.3" />
                  <stop offset="100%" stopColor={colorOf(series[0], 0)} stopOpacity="0" />
                </linearGradient>
              </defs>
            )}
            {values.map((v) => (
              <g key={v} className="nv-chart__grid">
                <line x1={left} x2={left + w} y1={Y(v)} y2={Y(v)} />
                <text x={left - 8} y={Y(v)} dy="0.32em" textAnchor="end">
                  {axisFmt(v)}
                </text>
              </g>
            ))}
            {data.map((d, i) =>
              i % every === 0 || i === data.length - 1 ? (
                <text key={i} className="nv-chart__x" x={X(i)} y={height - 8} textAnchor="middle">
                  {String(d[props.x])}
                </text>
              ) : null,
            )}
            {active !== null && <line className="nv-chart__cursor" x1={X(active)} x2={X(active)} y1={PAD.top} y2={PAD.top + h} />}
            {series.map((s, si) => {
              const line = data.map((d, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(num(d[s.key])).toFixed(1)}`).join(" ");
              return (
                <g key={s.key}>
                  {area && si === 0 && <path d={`${line} L${X(data.length - 1)} ${Y(0)} L${X(0)} ${Y(0)} Z`} fill={`url(#${gradient})`} />}
                  <path className="nv-chart__line" d={line} stroke={colorOf(s, si)} strokeDasharray={s.dashed ? "5 5" : undefined} />
                  {area && si === 0 && active === null && data.length > 1 && (
                    <>
                      <circle cx={X(data.length - 1)} cy={Y(num(data[data.length - 1][s.key]))} r="8" fill={colorOf(s, si)} opacity="0.18" />
                      <circle className="nv-chart__dot" cx={X(data.length - 1)} cy={Y(num(data[data.length - 1][s.key]))} r="4.5" fill={colorOf(s, si)} />
                    </>
                  )}
                  {active !== null && <circle className="nv-chart__dot" cx={X(active)} cy={Y(num(data[active][s.key]))} r="4.5" fill={colorOf(s, si)} />}
                </g>
              );
            })}
          </svg>
        );
        return { svg, tipX: active !== null ? X(active) : 0, tipY: PAD.top };
      }}
    </ChartFrame>
  );
}

export type BarChartProps<T extends Datum> = Common<T> & {
  /** vertical: bars rise from the bottom. horizontal: bars grow to the right, good for long names. */
  layout?: "vertical" | "horizontal";
};

/** Compare amounts across categories. Hover, tap or use the arrow keys to read each bar. */
export function BarChart<T extends Datum>(props: BarChartProps<T>) {
  const { data, series, layout = "vertical", format = (v: number) => v.toLocaleString(), formatAxis, height = 260 } = props;
  const [active, setActive] = useState<number | null>(null);
  const axisFmt = formatAxis ?? format;
  const max = Math.max(0, ...data.flatMap((d) => series.map((s) => num(d[s.key]))));
  const { top, values, left: yLeft } = yAxis(max, 4, axisFmt);
  const n = data.length;

  return (
    <ChartFrame {...props} format={format} height={height} active={active} setActive={setActive}>
      {(width) => {
        if (layout === "horizontal") {
          const left = Math.min(width * 0.4, Math.max(...data.map((d) => String(d[props.x]).length)) * 7 + 16);
          const w = Math.max(1, width - left - PAD.right - 8);
          const h = height - PAD.top - PAD.bottom;
          const band = h / n;
          const bar = Math.max(3, Math.min(28, (band * 0.6) / series.length));
          const V = (v: number) => (v / top) * w;
          const svg = (
            <svg
              width={width}
              height={height}
              aria-hidden="true"
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setActive(Math.max(0, Math.min(n - 1, Math.floor((e.clientY - r.top - PAD.top) / band))));
              }}
              onPointerLeave={() => setActive(null)}
            >
              {values.map((v) => (
                <g key={v} className="nv-chart__grid">
                  <line x1={left + V(v)} x2={left + V(v)} y1={PAD.top} y2={PAD.top + h} />
                  <text x={left + V(v)} y={height - 8} textAnchor="middle">
                    {axisFmt(v)}
                  </text>
                </g>
              ))}
              {data.map((d, i) => {
                const y0 = PAD.top + i * band + (band - bar * series.length) / 2;
                return (
                  <g key={i} data-active={active === i || undefined} className="nv-chart__band">
                    <rect className="nv-chart__hover" x={left - 4} y={PAD.top + i * band} width={w + 8} height={band} />
                    <text className="nv-chart__x" x={left - 8} y={PAD.top + i * band + band / 2} dy="0.32em" textAnchor="end">
                      {String(d[props.x])}
                    </text>
                    {series.map((s, si) => (
                      <rect key={s.key} className="nv-chart__bar" x={left} y={y0 + si * bar} width={Math.max(0, V(num(d[s.key])))} height={Math.max(1, bar - 2)} rx={Math.max(0, Math.min(6, bar / 2))} fill={colorOf(s, si)} />
                    ))}
                  </g>
                );
              })}
            </svg>
          );
          return { svg, tipX: active !== null ? left + V(num(data[active][series[0].key])) + 8 : 0, tipY: active !== null ? PAD.top + active * band : 0 };
        }

        const left = yLeft;
        const w = Math.max(1, width - left - PAD.right);
        const h = height - PAD.top - PAD.bottom;
        const band = w / n;
        const bar = Math.max(3, Math.min(36, (band * 0.7) / series.length));
        const Y = (v: number) => PAD.top + h - (v / top) * h;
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
            {data.map((d, i) => {
              const x0 = left + i * band + (band - bar * series.length) / 2;
              return (
                <g key={i} data-active={active === i || undefined} className="nv-chart__band">
                  <rect className="nv-chart__hover" x={left + i * band} y={PAD.top} width={band} height={h} />
                  {series.map((s, si) => {
                    const v = num(d[s.key]);
                    return <rect key={s.key} className="nv-chart__bar" x={x0 + si * bar + 1} y={Y(v)} width={Math.max(1, bar - 2)} height={Math.max(0, Y(0) - Y(v))} rx={Math.max(0, Math.min(6, bar / 3))} fill={colorOf(s, si)} />;
                  })}
                  {(i % every === 0 || i === n - 1) && (
                    <text className="nv-chart__x" x={left + i * band + band / 2} y={height - 8} textAnchor="middle">
                      {String(d[props.x])}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        );
        return { svg, tipX: active !== null ? left + active * band + band / 2 : 0, tipY: PAD.top };
      }}
    </ChartFrame>
  );
}

/* Shared with charts-2.tsx. Not part of the public API. */
export { ChartFrame as _ChartFrame, yAxis as _yAxis, colorOf as _colorOf, num as _num, PAD as _PAD, useWidth as _useWidth };
export type { Common as _Common, Datum as _Datum };
