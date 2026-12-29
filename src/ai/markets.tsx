"use client";

import { useId, type CSSProperties } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels, type Say } from "../lib/labels.tsx";
import { Icon } from "../lib/icons.tsx";

const pctText = (p: number) => `${p >= 0 ? "+" : "−"}${Math.abs(p).toFixed(2)}%`;
const tone = (p: number) => (p >= 0 ? "up" : "down");
const color = (i: number) => `var(--nv-chart-${(i % 5) + 1})`;

/** A ticker's letters in a tile. Neev draws no company logos; pass your licensed logo as `logo`. */
export function TickerMark({ symbol, logo, size = "md" }: { symbol: string; logo?: string; size?: "sm" | "md" }) {
  return (
    <span className="nv-ticker" data-size={size} aria-hidden="true">
      {logo ? <img src={logo} alt="" /> : symbol.slice(0, 4)}
    </span>
  );
}

function path(values: number[], w: number, h: number, min: number, max: number) {
  const span = max - min || 1;
  return values.map((v, i) => `${i ? "L" : "M"}${((i / Math.max(1, values.length - 1)) * w).toFixed(1)},${(h - ((v - min) / span) * h).toFixed(1)}`).join("");
}

function MiniSpark({ values, up }: { values: number[]; up: boolean }) {
  if (values.length < 2) return null;
  return (
    <svg className="nv-mini-spark" viewBox="0 0 64 24" preserveAspectRatio="none" aria-hidden="true" data-tone={up ? "up" : "down"}>
      <path d={path(values, 64, 22, Math.min(...values), Math.max(...values))} className="nv-draw" vectorEffect="non-scaling-stroke" transform="translate(0 1)" />
    </svg>
  );
}

/* ---------- Compare ---------- */

const listNames = (n: string[], tr: Say) => (n.length < 2 ? n.join("") : tr("{names} and {last}", { names: n.slice(0, -1).join(", "), last: n[n.length - 1] }));

export type StockCompareCardProps = {
  /** Two to four shares. Values are prices over the same dates; the card compares % change. */
  series: { symbol: string; name: string; values: number[]; color?: string }[];
  /** The period: “this year”. */
  period: string;
  /** Labels under the start and end of the chart. */
  from?: string;
  to?: string;
  source?: string;
  className?: string;
};

/** Two or more shares on one chart, as % change from the same start, so different prices compare
 *  fairly. Each line also reads as text: “Apple +12.40% this year”. */
export function StockCompareCard({ series, period, from, to, source, className }: StockCompareCardProps) {
  const tr = useLabels();
  const id = useId();
  const changes = series.map((s) => s.values.map((v) => ((v - s.values[0]) / s.values[0]) * 100));
  const all = changes.flat();
  const min = Math.min(0, ...all);
  const max = Math.max(0, ...all);
  const zero = 100 - ((0 - min) / (max - min || 1)) * 100;
  const ends = changes.map((c) => c[c.length - 1] ?? 0);
  const best = ends.indexOf(Math.max(...ends));
  return (
    <article className={cx("nv-answer", "nv-compare", className)} aria-labelledby={`${id}-t`}>
      <header>
        <p id={`${id}-t`} className="nv-compare__title">
          {listNames(series.map((s) => s.name), tr)}, {period}
        </p>
        <p className="nv-compare__lead">
          {series[best]?.name} {tr("did best,")} {pctText(ends[best] ?? 0)}.
        </p>
      </header>
      <ul className="nv-compare__legend">
        {series.map((s, i) => (
          <li key={s.symbol}>
            <span className="nv-compare__swatch" style={{ background: s.color ?? color(i) }} aria-hidden="true" />
            <TickerMark symbol={s.symbol} size="sm" />
            <span className="nv-compare__name">{s.name}</span>
            <span className="nv-change" data-tone={tone(ends[i])}>
              {pctText(ends[i])}
            </span>
          </li>
        ))}
      </ul>
      <div className="nv-compare__plot">
        <svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">
          <line x1="0" x2="300" y1={zero} y2={zero} className="nv-compare__zero" vectorEffect="non-scaling-stroke" />
          {changes.map((c, i) => (
            <path key={series[i].symbol} d={path(c, 300, 100, min, max)} className="nv-draw" stroke={series[i].color ?? color(i)} vectorEffect="non-scaling-stroke" style={{ "--d": `${i * 0.15}s` } as CSSProperties} />
          ))}
        </svg>
        {(from || to) && (
          <div className="nv-compare__axis" aria-hidden="true">
            <span>{from}</span>
            <span>{to}</span>
          </div>
        )}
      </div>
      {source && <footer className="nv-answer__foot">{source}</footer>}
    </article>
  );
}

/* ---------- Watchlist ---------- */

export type WatchItem = { symbol: string; name: string; price: number; /** % change today. */ change: number; spark?: number[]; logo?: string };

export type WatchlistProps = {
  items: WatchItem[];
  title?: string;
  currency?: string;
  locale?: string;
  /** Makes each row a button. */
  onSelect?: (symbol: string) => void;
  source?: string;
  className?: string;
};

/** The shares someone follows: price, today's change and the day's line. */
export function Watchlist({ items, title: titleProp, currency = "USD", locale, onSelect, source, className }: WatchlistProps) {
  const tr = useLabels();
  const title = titleProp === undefined ? tr("Watchlist") : titleProp;
  const id = useId();
  const money = (n: number) => n.toLocaleString(locale, { style: "currency", currency, maximumFractionDigits: 2 });
  const up = items.filter((i) => i.change >= 0).length;
  return (
    <article className={cx("nv-answer", "nv-watch", className)} aria-labelledby={`${id}-t`}>
      <header className="nv-watch__head">
        <p id={`${id}-t`} className="nv-compare__title">
          {title}
        </p>
        <p className="nv-watch__sum">
          {up} {tr("up,")} {items.length - up} {tr("down today")}
        </p>
      </header>
      <ul className="nv-watch__list">
        {items.map((it) => {
          const row = (
            <>
              <TickerMark symbol={it.symbol} logo={it.logo} />
              <span className="nv-watch__who">
                <strong>{it.symbol}</strong>
                <span>{it.name}</span>
              </span>
              {it.spark && <MiniSpark values={it.spark} up={it.change >= 0} />}
              <span className="nv-watch__price">
                {money(it.price)}
                <span className="nv-change" data-tone={tone(it.change)}>
                  {pctText(it.change)}
                </span>
              </span>
            </>
          );
          return (
            <li key={it.symbol}>
              {onSelect ? (
                <button type="button" className="nv-watch__row" onClick={() => onSelect(it.symbol)}>
                  {row}
                </button>
              ) : (
                <div className="nv-watch__row">{row}</div>
              )}
            </li>
          );
        })}
      </ul>
      {source && <footer className="nv-answer__foot">{source}</footer>}
    </article>
  );
}

/* ---------- Market summary ---------- */

export type MarketSummaryProps = {
  /** The day: “Thursday, 17 December”. */
  title: string;
  indices: { name: string; value: number; change: number; spark?: number[] }[];
  /** Biggest moves among the shares you follow, or the market's. */
  movers?: { symbol: string; name: string; change: number }[];
  /** One sentence on why the market moved, with its source in `source`. */
  note?: string;
  locale?: string;
  source?: string;
  className?: string;
};

/** How the market closed: the main indices, the biggest moves and one line on why. */
export function MarketSummary({ title, indices, movers, note, locale, source, className }: MarketSummaryProps) {
  const tr = useLabels();
  const id = useId();
  return (
    <article className={cx("nv-answer", "nv-market", className)} aria-labelledby={`${id}-t`}>
      <p id={`${id}-t`} className="nv-compare__title">
        {title}
      </p>
      <ul className="nv-market__indices">
        {indices.map((x) => (
          <li key={x.name}>
            <span className="nv-market__name">{x.name}</span>
            <span className="nv-market__value">{x.value.toLocaleString(locale, { maximumFractionDigits: 2 })}</span>
            <span className="nv-change" data-tone={tone(x.change)}>
              <Icon name={x.change >= 0 ? "trending-up" : "trending-down"} />
              {pctText(x.change)}
            </span>
            {x.spark && <MiniSpark values={x.spark} up={x.change >= 0} />}
          </li>
        ))}
      </ul>
      {note && <p className="nv-market__note">{note}</p>}
      {movers && movers.length > 0 && (
        <div className="nv-market__movers">
          <p className="nv-market__sub">{tr("Biggest moves")}</p>
          <ul>
            {[...movers]
              .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
              .map((m) => (
                <li key={m.symbol}>
                  <TickerMark symbol={m.symbol} size="sm" />
                  <span className="nv-watch__who">
                    <strong>{m.symbol}</strong>
                    <span>{m.name}</span>
                  </span>
                  <span className="nv-change" data-tone={tone(m.change)}>
                    {pctText(m.change)}
                  </span>
                </li>
              ))}
          </ul>
        </div>
      )}
      {source && <footer className="nv-answer__foot">{source}</footer>}
    </article>
  );
}
