"use client";

import { useId, useState, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { label, useLabels, type LabelText } from "../lib/labels.tsx";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { Button } from "../components/button.tsx";
import { Checkbox } from "../components/choice.tsx";
import { Input, Select, Textarea } from "../components/field.tsx";
import { Field } from "../components/form-layout.tsx";
import { SegmentedControl, TokenInput } from "../components/choosers.tsx";

/* ---------- Usage limit ---------- */

export type UsageLimitProps = {
  /** What is counted: “Messages”, “Image credits”. */
  label: string;
  used: number;
  limit: number;
  /** When it fills up again, in words: “at 4:00 pm”, “on 1 January”. */
  resets?: string;
  /** Formats the numbers, like (n) => `${n} GB`. */
  format?: (n: number) => string;
  /** An action for when the limit is near, like an Upgrade button. */
  action?: ReactNode;
  /** card stands on its own; inline sits in a composer or a menu. */
  appearance?: "card" | "inline";
  className?: string;
};

/** How much of a plan's limit is used, with when it resets. Turns amber at 80% and red when
 *  it runs out, and always says what happens next in words, not only in colour. */
export function UsageLimit({ label, used, limit, resets, format = (n) => n.toLocaleString(), action, appearance = "card", className }: UsageLimitProps) {
  const tr = useLabels();
  const share = limit > 0 ? Math.min(1, used / limit) : 1;
  const tone = share >= 1 ? "danger" : share >= 0.8 ? "warning" : "default";
  const left = Math.max(0, limit - used);
  const note =
    tone === "danger"
      ? tr("You’ve used all {limit}.{resets}", { limit: format(limit), resets: resets ? tr(" More {resets}.", { resets }) : "" })
      : tr("{amount} left{resets}.", { amount: format(left), resets: resets ? tr(", resets {resets}", { resets }) : "" });
  return (
    <div className={cx("nv-usage", className)} data-tone={tone} data-appearance={appearance}>
      <div className="nv-usage__top">
        <span className="nv-usage__label">{label}</span>
        <span className="nv-usage__nums">
          {format(used)} {tr("of")} {format(limit)}
        </span>
      </div>
      <div
        className="nv-usage__bar"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(used, limit)}
        aria-valuetext={tr("{used} of {limit} used", { used: format(used), limit: format(limit) })}
      >
        <span style={{ width: `${share * 100}%` }} />
      </div>
      <div className="nv-usage__foot">
        <span className="nv-usage__note">{note}</span>
        {action && tone !== "default" && action}
      </div>
    </div>
  );
}

/* ---------- Agent builder ---------- */

export type AgentConfig = {
  name: string;
  description: string;
  instructions: string;
  model: string;
  tools: string[];
  starters: string[];
};

export type AgentTool = { id: string; label: string; description?: string; icon?: IconSource };

export type AgentBuilderProps = {
  value: AgentConfig;
  onChange: (value: AgentConfig) => void;
  models: { id: string; label: string }[];
  tools: AgentTool[];
  /** A slot for knowledge files, such as a FileUploader. */
  knowledge?: ReactNode;
  onSave?: () => void;
  saveLabel?: string;
  /** The level of each part's heading. h3 by default. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
};

const INSTRUCTIONS_MAX = 4000;

/** A form to set up an AI agent: who it is, what it should do, which model and tools it may use,
 *  and what it knows. Pair it with a chat preview so people can try it as they change it. */
export function AgentBuilder({ value, onChange, models, tools, knowledge, onSave, saveLabel: saveLabelProp, headingLevel = 3, className }: AgentBuilderProps) {
  const tr = useLabels();
  const saveLabel = saveLabelProp === undefined ? tr("Save agent") : saveLabelProp;
  const H = `h${headingLevel}` as "h3";
  const id = useId();
  const set = <K extends keyof AgentConfig>(key: K, v: AgentConfig[K]) => onChange({ ...value, [key]: v });
  const missing = !value.name.trim() ? tr("Give the agent a name.") : !value.instructions.trim() ? tr("Write what the agent should do.") : "";
  const [tried, setTried] = useState(false);
  return (
    <form
      className={cx("nv-agent-builder", className)}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (!missing) onSave?.();
      }}
    >
      <section className="nv-agent-builder__section" aria-labelledby={`${id}-who`}>
        <H id={`${id}-who`}>{tr("Who it is")}</H>
        <Field label={tr("Name")} error={tried && !value.name.trim() ? tr("Give the agent a name.") : undefined}>
          <Input value={value.name} placeholder={tr("Stock helper")} onChange={(e) => set("name", e.target.value)} />
        </Field>
        <Field label={tr("Description")} description={tr("One line people see before they start a chat.")}>
          <Input value={value.description} placeholder={tr("Keeps an eye on stock and drafts reorders")} onChange={(e) => set("description", e.target.value)} />
        </Field>
      </section>
      <section className="nv-agent-builder__section" aria-labelledby={`${id}-what`}>
        <H id={`${id}-what`}>{tr("What it does")}</H>
        <Field
          label={tr("Instructions")}
          description={`Say what it should do, what it must never do, and how it should sound. ${value.instructions.length.toLocaleString()} of ${INSTRUCTIONS_MAX.toLocaleString()} characters.`}
          error={tried && !value.instructions.trim() ? tr("Write what the agent should do.") : undefined}
        >
          <Textarea rows={6} maxLength={INSTRUCTIONS_MAX} value={value.instructions} placeholder={tr("You help a small textile studio. Check stock every morning…")} onChange={(e) => set("instructions", e.target.value)} />
        </Field>
        <div className="nv-agent-builder__field">
          <label htmlFor={`${id}-starters`} className="nv-label">
            {tr("Conversation starters")}
          </label>
          <TokenInput
            id={`${id}-starters`}
            aria-describedby={`${id}-starters-d`}
            placeholder={tr("What’s running low this week?")}
            tokens={value.starters.map((s) => ({ id: s, label: s }))}
            onAdd={(t) => {
              if (value.starters.includes(t) || value.starters.length >= 4) return false;
              set("starters", [...value.starters, t]);
            }}
            onRemove={(s) => set("starters", value.starters.filter((x) => x !== s))}
          />
          <p id={`${id}-starters-d`} className="nv-agent-builder__hint">
            {tr("Up to 4. Press Enter after each one.")}
          </p>
        </div>
      </section>
      <section className="nv-agent-builder__section" aria-labelledby={`${id}-how`}>
        <H id={`${id}-how`}>{tr("Model and tools")}</H>
        <Field label={tr("Model")}>
          <Select value={value.model} onChange={(e) => set("model", e.target.value)}>
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </Select>
        </Field>
        <fieldset className="nv-agent-builder__tools">
          <legend className="nv-label">{tr("Tools it may use")}</legend>
          {tools.map((t) => (
            <div key={t.id} className="nv-agent-builder__tool" data-on={value.tools.includes(t.id) || undefined}>
              {t.icon && <Icon name={t.icon} />}
              <Checkbox
                label={
                  <span className="nv-agent-builder__tool-text">
                    <strong>{t.label}</strong>
                    {t.description && <span>{t.description}</span>}
                  </span>
                }
                checked={value.tools.includes(t.id)}
                onChange={(e) => set("tools", e.target.checked ? [...value.tools, t.id] : value.tools.filter((x) => x !== t.id))}
              />
            </div>
          ))}
        </fieldset>
      </section>
      {knowledge && (
        <section className="nv-agent-builder__section" aria-labelledby={`${id}-know`}>
          <H id={`${id}-know`}>{tr("What it knows")}</H>
          {knowledge}
        </section>
      )}
      {onSave && (
        <div className="nv-agent-builder__foot">
          {tried && missing && (
            <p className="nv-agent-builder__error" role="alert">
              {missing}
            </p>
          )}
          <Button type="submit" variant="primary">
            {saveLabel}
          </Button>
        </div>
      )}
    </form>
  );
}

/* ---------- Weather card ---------- */

export type WeatherKind = "sun" | "cloud-sun" | "cloud" | "cloud-rain" | "snow" | "wind";
const WEATHER_WORD: Record<WeatherKind, LabelText> = { sun: label("Clear"), "cloud-sun": label("Partly cloudy"), cloud: label("Cloudy"), "cloud-rain": label("Rain"), snow: label("Snow"), wind: label("Windy") };

export type WeatherCardProps = {
  location: string;
  /** When the reading was taken, in words: “Updated 4:10 pm”. */
  updated?: string;
  unit?: "C" | "F";
  now: { temp: number; kind: WeatherKind; label?: string; feelsLike?: number };
  high: number;
  low: number;
  details?: { label: string; value: string; icon?: IconSource }[];
  hourly?: { time: string; temp: number; kind: WeatherKind; rain?: number }[];
  daily?: { day: string; high: number; low: number; kind: WeatherKind }[];
  className?: string;
};

/** The weather for a place, as an assistant answers it in chat: now, the next hours and the week. */
export function WeatherCard({ location, updated, unit = "C", now, high, low, details, hourly, daily, className }: WeatherCardProps) {
  const tr = useLabels();
  const t = (n: number) => `${Math.round(n)}°`;
  const span = daily?.length ? { min: Math.min(...daily.map((d) => d.low)), max: Math.max(...daily.map((d) => d.high)) } : null;
  return (
    <article className={cx("nv-answer", "nv-weather", className)} aria-label={tr("Weather in {location}", { location })} data-kind={now.kind}>
      <header className="nv-weather__now">
        <div>
          <p className="nv-weather__place">
            <Icon name="location" /> {location}
          </p>
          <p className="nv-weather__temp">
            {t(now.temp)}
            <span className="nv-sr-only">{unit}</span>
            <span className="nv-weather__unit" aria-hidden="true">
              {unit}
            </span>
          </p>
          <p className="nv-weather__cond">
            {now.label ?? tr(WEATHER_WORD[now.kind])}{tr(". High")} {t(high)}{tr(", low")} {t(low)}
            {now.feelsLike !== undefined && tr(", feels like {temperature}", { temperature: t(now.feelsLike) })}.
          </p>
        </div>
        <Icon name={now.kind} className="nv-weather__big" />
      </header>
      {details && details.length > 0 && (
        <dl className="nv-weather__details">
          {details.map((d) => (
            <div key={d.label}>
              <dt>
                {d.icon && <Icon name={d.icon} />}
                {d.label}
              </dt>
              <dd>{d.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {hourly && hourly.length > 0 && (
        <ol tabIndex={0} className="nv-weather__hours" aria-label={tr("Next hours")}>
          {hourly.map((h) => (
            <li key={h.time}>
              <span className="nv-weather__h-time">{h.time}</span>
              <Icon name={h.kind} label={tr(WEATHER_WORD[h.kind])} />
              <span className="nv-weather__h-temp">{t(h.temp)}</span>
              {h.rain !== undefined && h.rain > 0 && <span className="nv-weather__rain">{h.rain}{tr("% rain")}</span>}
            </li>
          ))}
        </ol>
      )}
      {daily && span && (
        <ol className="nv-weather__days" aria-label={tr("This week")}>
          {daily.map((d) => (
            <li key={d.day}>
              <span className="nv-weather__day">{d.day}</span>
              <Icon name={d.kind} label={tr(WEATHER_WORD[d.kind])} />
              <span className="nv-weather__lo">{t(d.low)}</span>
              <span className="nv-weather__range" aria-hidden="true">
                <span
                  style={{
                    insetInlineStart: `${((d.low - span.min) / Math.max(1, span.max - span.min)) * 100}%`,
                    insetInlineEnd: `${100 - ((d.high - span.min) / Math.max(1, span.max - span.min)) * 100}%`,
                  }}
                />
              </span>
              <span className="nv-weather__hi">{t(d.high)}</span>
            </li>
          ))}
        </ol>
      )}
      {updated && <footer className="nv-answer__foot">{updated}</footer>}
    </article>
  );
}

/* ---------- Stock card ---------- */

export type StockCardProps = {
  symbol: string;
  name: string;
  /** Prices for each range, oldest first, like { "1D": [...], "1M": [...] }. */
  series: Record<string, number[]>;
  defaultRange?: string;
  currency?: string;
  /** Key figures under the chart: Open, Day range, Volume, Market cap. */
  stats?: { label: string; value: string }[];
  /** Where the numbers come from and how fresh they are. Always show it. */
  source?: string;
  locale?: string;
  className?: string;
};

function Spark({ data, label, tone }: { data: number[]; label: string; tone: "up" | "down" }) {
  const id = useId();
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pad = (max - min) * 0.1 || 1;
  const x = (i: number) => (i / (data.length - 1)) * 300;
  const y = (v: number) => 100 - ((v - min + pad) / (max - min + pad * 2)) * 100;
  const line = data.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  return (
    <svg className="nv-stock__chart" viewBox="0 0 300 100" preserveAspectRatio="none" role="img" aria-label={label} data-tone={tone}>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.18" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1="0" x2="300" y1={y(data[0])} y2={y(data[0])} className="nv-stock__base" vectorEffect="non-scaling-stroke" />
      <path d={`${line}L300,100L0,100Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

/** A share price as an assistant answers it in chat: price, change, a chart by range and key
 *  figures. Show the data's source and delay with it. */
export function StockCard({ symbol, name, series, defaultRange, currency = "INR", stats, source, locale, className }: StockCardProps) {
  const tr = useLabels();
  const ranges = Object.keys(series);
  const [range, setRange] = useState(defaultRange ?? ranges[0]);
  const data = series[range] ?? [];
  const first = data[0] ?? 0;
  const last = data[data.length - 1] ?? 0;
  const change = last - first;
  const pct = first ? (change / first) * 100 : 0;
  const tone = change >= 0 ? "up" : "down";
  const money = (n: number) => n.toLocaleString(locale, { style: "currency", currency, maximumFractionDigits: 2 });
  return (
    <article className={cx("nv-answer", "nv-stock", className)} aria-label={tr("{name} share price", { name })}>
      <header className="nv-stock__head">
        <div>
          <p className="nv-stock__name">
            <strong>{symbol}</strong> {name}
          </p>
          <p className="nv-stock__price">{money(last)}</p>
          <p className="nv-stock__change" data-tone={tone}>
            <Icon name={tone === "up" ? "trending-up" : "trending-down"} />
            {change >= 0 ? tr("Up") : tr("Down")} {money(Math.abs(change))} ({Math.abs(pct).toFixed(2)}{tr("%) over")} {range}
          </p>
        </div>
        <SegmentedControl size="sm" label={tr("Range")} options={ranges.map((r) => ({ value: r, label: r }))} value={range} onValueChange={setRange} />
      </header>
      <Spark data={data} tone={tone} label={tr("{symbol} over {range}: from {first} to {last}, low {low}, high {high}.", { symbol, range, first: money(first), last: money(last), low: money(Math.min(...data)), high: money(Math.max(...data)) })} />
      {stats && stats.length > 0 && (
        <dl className="nv-stock__stats">
          {stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {source && <footer className="nv-answer__foot">{source}</footer>}
    </article>
  );
}

/* ---------- Places card ---------- */

export type Place = {
  id: string;
  name: string;
  category?: string;
  rating?: number;
  reviews?: number;
  distance?: string;
  address?: string;
  /** Open now: true or false. Leave out when unknown. */
  open?: boolean;
  lat: number;
  lng: number;
  href?: string;
};

export type PlacesCardProps = {
  places: Place[];
  /** What was searched: “Cafés near Bandra”. */
  title: string;
  /** Where the place data comes from. */
  source?: string;
  className?: string;
};

/** Places as an assistant answers them in chat: a numbered list beside a simple drawn map of where
 *  they are. The list is the accessible way in; the map repeats it for people who look. */
export function PlacesCard({ places, title, source, className }: PlacesCardProps) {
  const tr = useLabels();
  const [chosen, setChosen] = useState<string | null>(places[0]?.id ?? null);
  const lats = places.map((p) => p.lat);
  const lngs = places.map((p) => p.lng);
  const box = { n: Math.max(...lats), s: Math.min(...lats), e: Math.max(...lngs), w: Math.min(...lngs) };
  const px = (p: Place) => 8 + ((p.lng - box.w) / Math.max(1e-6, box.e - box.w)) * 84;
  const py = (p: Place) => 12 + ((box.n - p.lat) / Math.max(1e-6, box.n - box.s)) * 76;
  return (
    <article className={cx("nv-answer", "nv-places", className)} aria-label={title}>
      <header className="nv-places__head">
        <h3>{title}</h3>
        <span>
          {places.length === 1 ? tr("1 place") : tr("{count} places", { count: places.length })}
        </span>
      </header>
      <div className="nv-places__body">
        <div className="nv-places__map" aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0 30 Q30 22 55 38 T100 34" className="nv-places__road" />
            <path d="M0 72 Q40 64 62 78 T100 70" className="nv-places__road" />
            <path d="M28 0 Q34 40 24 100" className="nv-places__road" />
            <path d="M74 0 Q66 50 80 100" className="nv-places__road" />
            <path d="M0 88 Q20 80 44 92 L44 100 L0 100Z" className="nv-places__water" />
          </svg>
          {places.map((p, i) => (
            <span
              key={p.id}
              className="nv-places__pin"
              data-on={chosen === p.id || undefined}
              style={{ left: `${px(p)}%`, top: `${py(p)}%` }}
              onClick={() => setChosen(p.id)}
            >
              <span>{i + 1}</span>
            </span>
          ))}
        </div>
        <ol className="nv-places__list">
          {places.map((p, i) => (
            <li key={p.id} data-on={chosen === p.id || undefined}>
              <button type="button" aria-pressed={chosen === p.id} onClick={() => setChosen(p.id)} onFocus={() => setChosen(p.id)}>
                <span className="nv-places__n" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="nv-places__text">
                  <strong>{p.name}</strong>
                  <span className="nv-places__meta">
                    {[
                      p.rating !== undefined ? tr("{stars} stars{reviews}", { stars: p.rating.toFixed(1), reviews: p.reviews ? ` (${p.reviews.toLocaleString()})` : "" }) : "",
                      p.category,
                      p.distance,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                  {(p.open !== undefined || p.address) && (
                    <span className="nv-places__meta">
                      {p.open !== undefined && <span data-open={p.open}>{p.open ? tr("Open now") : tr("Closed now")}</span>}
                      {p.open !== undefined && p.address && ". "}
                      {p.address}
                    </span>
                  )}
                </span>
              </button>
              {p.href && (
                <a className="nv-places__go" href={p.href} target="_blank" rel="noreferrer" aria-label={tr("Directions to {name} (opens in a new tab)", { name: p.name })}>
                  <Icon name="arrow-up-right" />
                </a>
              )}
            </li>
          ))}
        </ol>
      </div>
      {source && <footer className="nv-answer__foot">{source}</footer>}
    </article>
  );
}
