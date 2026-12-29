"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { curve } from "../lib/curve.ts";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useEntrance } from "../lib/press.tsx";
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
  /** Hide the legend when the page already names the lines. */
  hideLegend?: boolean;
  /** Formats values on the axis, in the tooltip and in the data table. */
  format?: (value: number) => string;
  /** Shorter format for axis labels. Defaults to `format`. */
  formatAxis?: (value: number) => string;
  height?: number;
  className?: string;
};

const colorOf = (s: Series, i: number) => s.color ?? `var(--nv-chart-${(i % 5) + 1})`;
const has = (v: unknown) => typeof v === "number" && Number.isFinite(v);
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
  hideLegend,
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
  const tr = useLabels();
  const id = useId();
  const [ref, width] = useWidth();
  const entering = useEntrance();
  const drawn = width > 0 ? children(width) : null;
  const point = active !== null ? data[active] : undefined;
  const reading = point ? `${String(point[x])}: ${series.filter((s) => has(point[s.key])).map((s) => `${s.label} ${format(num(point[s.key]))}`).join(", ")}` : "";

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
    <figure className={cx("nv-chart", className)} data-enter={entering || undefined} aria-labelledby={`${id}-t`} aria-describedby={description ? `${id}-d` : undefined}>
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
      {series.length > 1 && !hideLegend && (
        <ul className="nv-chart__legend" aria-hidden="true">
          {series.map((s, i) => (
            <li key={s.key}>
              <i style={{ background: colorOf(s, i) }} data-dashed={s.dashed || undefined} />
              {s.label}
            </li>
          ))}
        </ul>
      )}
      <div
        ref={ref}
        className="nv-chart__plot"
        style={{ height }}
        tabIndex={0}
        role="group"
        aria-label={tr("{title}. Use the arrow keys to read each point.", { title })}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
      >
        {drawn?.svg}
        {point && drawn && (
          <div className="nv-chart__tip" aria-hidden="true" style={{ left: drawn.tipX, top: drawn.tipY }} data-flip={drawn.tipX > width * 0.6 || undefined}>
            <p className="nv-chart__tip-title">{String(point[x])}</p>
            {series.map((s, i) =>
              has(point[s.key]) ? (
                <p key={s.key} className="nv-chart__tip-row">
                  <i style={{ background: colorOf(s, i) }} />
                  <span>{s.label}</span>
                  <b>{format(num(point[s.key]))}</b>
                </p>
              ) : null,
            )}
          </div>
        )}
        <p className="nv-sr-only" aria-live="polite">
          {reading}
        </p>
      </div>
      <div className="nv-sr-only">
        <table>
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
                  <td key={s.key}>{has(d[s.key]) ? format(num(d[s.key])) : tr("No data")}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
  /** Leave out the numbers beside the lines. For a chart whose headline already says the value. */
  hideAxis?: boolean;
  /** Marks along the x axis. Without it, as many as fit. */
  ticks?: string[];
};

/** Values over time. Hover, tap or use the arrow keys to read each point. */
export function LineChart<T extends Datum>(props: LineChartProps<T>) {
  const { data, series, area = false, hideAxis = false, ticks, format = (v: number) => v.toLocaleString(), formatAxis, height = 260 } = props;
  const [active, setActive] = useState<number | null>(null);
  const gradient = useId();
  const axisFmt = formatAxis ?? format;
  const max = Math.max(0, ...data.flatMap((d) => series.map((s) => num(d[s.key]))));
  const axis = yAxis(max, 4, axisFmt);
  const { top, values } = axis;
  const left = hideAxis ? 0 : axis.left;

  return (
    <ChartFrame {...props} format={format} height={height} active={active} setActive={setActive}>
      {(width) => {
        const w = Math.max(1, width - left - (hideAxis ? 0 : PAD.right));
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
                  <stop offset="0%" stopColor={colorOf(series[0], 0)} stopOpacity="0.14" />
                  <stop offset="100%" stopColor={colorOf(series[0], 0)} stopOpacity="0" />
                </linearGradient>
              </defs>
            )}
            {values.map((v) => (
              <g key={v} className="nv-chart__grid">
                <line x1={left} x2={left + w} y1={Y(v)} y2={Y(v)} />
                {!hideAxis && (
                  <text x={left - 8} y={Y(v)} dy="0.32em" textAnchor="end">
                    {axisFmt(v)}
                  </text>
                )}
              </g>
            ))}
            {data.map((d, i) => {
              const last = i === data.length - 1;
              const label = String(d[props.x]);
              // The last label always shows, so the one just before it makes room.
              const show = ticks ? ticks.includes(label) : (i % every === 0 && (last || data.length - 1 - i >= every)) || last;
              return show ? (
                <text key={i} className="nv-chart__x" x={X(i)} y={height - 6} textAnchor={hideAxis && i === 0 ? "start" : hideAxis && last ? "end" : "middle"}>
                  {label}
                </text>
              ) : null;
            })}
            {active !== null && <line className="nv-chart__cursor" x1={X(active)} x2={X(active)} y1={PAD.top} y2={PAD.top + h} />}
            <g className="nv-chart__lines">
            {series.map((s, si) => ({ s, si })).reverse().map(({ s, si }) => {
              // A missing value ends the line there: this month stops at today.
              const at = data.map((_, i) => i).filter((i) => has(data[i][s.key]));
              if (!at.length) return null;
              const line = curve(at.map((i) => [X(i), Y(num(data[i][s.key]))] as const));
              const end = at[at.length - 1];
              return (
                <g key={s.key}>
                  {area && si === 0 && <path d={`${line} L${X(end)} ${Y(0)} L${X(at[0])} ${Y(0)} Z`} fill={`url(#${gradient})`} />}
                  <path className="nv-chart__line" data-lead={si === 0 || undefined} d={line} stroke={colorOf(s, si)} strokeDasharray={s.dashed ? "4 5" : undefined} />
                  {area && si === 0 && active === null && at.length > 1 && <circle className="nv-chart__dot" cx={X(end)} cy={Y(num(data[end][s.key]))} r="4.5" fill={colorOf(s, si)} />}
                  {active !== null && has(data[active][s.key]) && <circle className="nv-chart__dot" cx={X(active)} cy={Y(num(data[active][s.key]))} r="4.5" fill={colorOf(s, si)} />}
                </g>
              );
            })}
            </g>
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
  /** The label of the bar that matters, like this month. It keeps the colour and the others go grey. */
  highlight?: string;
};

/** Compare amounts across categories. Hover, tap or use the arrow keys to read each bar. */
export function BarChart<T extends Datum>(props: BarChartProps<T>) {
  const { data, series, layout = "vertical", highlight, format = (v: number) => v.toLocaleString(), formatAxis, height = 260 } = props;
  const [active, setActive] = useState<number | null>(null);
  const axisFmt = formatAxis ?? format;
  const max = Math.max(0, ...data.flatMap((d) => series.map((s) => num(d[s.key]))));
  const { top, values, left: yLeft } = yAxis(max, 4, axisFmt);
  const n = data.length;
  const fillOf = (d: T, s: Series, si: number) => (highlight !== undefined && String(d[props.x]) !== highlight ? "var(--nv-chart-rest)" : colorOf(s, si));

  return (
    <ChartFrame {...props} format={format} height={height} active={active} setActive={setActive}>
      {(width) => {
        if (layout === "horizontal") {
          const left = Math.min(width * 0.4, Math.max(...data.map((d) => String(d[props.x]).length)) * 7.4 + 16);
          // One series says its value at the end of each bar, so it needs no scale.
          const single = series.length === 1;
          const room = single ? Math.max(...data.map((d) => format(num(d[series[0].key])).length)) * 7.4 + 12 : PAD.right + 8;
          const w = Math.max(1, width - left - room);
          const h = single ? height : height - PAD.top - PAD.bottom;
          const padTop = single ? 0 : PAD.top;
          const band = h / n;
          const bar = Math.max(3, Math.min(single ? 10 : 24, (band * 0.6) / series.length));
          const V = (v: number) => (v / (single ? Math.max(max, 1) : top)) * w;
          const svg = (
            <svg
              width={width}
              height={height}
              aria-hidden="true"
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setActive(Math.max(0, Math.min(n - 1, Math.floor((e.clientY - r.top - padTop) / band))));
              }}
              onPointerLeave={() => setActive(null)}
            >
              {!single && values.map((v) => (
                <g key={v} className="nv-chart__grid">
                  <line x1={left + V(v)} x2={left + V(v)} y1={padTop} y2={padTop + h} />
                  <text x={left + V(v)} y={height - 8} textAnchor="middle">
                    {axisFmt(v)}
                  </text>
                </g>
              ))}
              {data.map((d, i) => {
                const y0 = padTop + i * band + (band - bar * series.length) / 2;
                return (
                  <g key={i} data-active={active === i || undefined} className="nv-chart__band">
                    <rect className="nv-chart__hover" x={left - 4} y={padTop + i * band} width={w + 8} height={band} />
                    <text className="nv-chart__name" x={0} y={padTop + i * band + band / 2} dy="0.32em">
                      {String(d[props.x])}
                    </text>
                    {series.map((s, si) => (
                      <rect key={s.key} className="nv-chart__bar" style={{ "--i": i, "--nv-bar-from": "left", "--nv-bar-start": "0 1" } as CSSProperties} x={left} y={y0 + si * bar} width={Math.max(0, V(num(d[s.key])))} height={Math.max(1, single ? bar : bar - 2)} rx={Math.max(0, Math.min(5, bar / 2))} fill={fillOf(d, s, si)} />
                    ))}
                    {single && (
                      <text className="nv-chart__value" x={width} y={padTop + i * band + band / 2} dy="0.32em" textAnchor="end">
                        {format(num(d[series[0].key]))}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          );
          return { svg, tipX: active !== null ? left + V(num(data[active][series[0].key])) + 8 : 0, tipY: active !== null ? padTop + active * band : 0 };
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
                    return <rect key={s.key} className="nv-chart__bar" style={{ "--i": i } as CSSProperties} x={x0 + si * bar + 1} y={Y(v)} width={Math.max(1, bar - 2)} height={Math.max(0, Y(0) - Y(v))} rx={Math.max(0, Math.min(5, bar / 3))} fill={fillOf(d, s, si)} />;
                  })}
                  {((i % every === 0 && n - 1 - i >= every) || i === n - 1) && (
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
