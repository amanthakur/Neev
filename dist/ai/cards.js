"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { cx } from "../lib/cx.js";
import { label, useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
import { Button } from "../components/button.js";
import { Checkbox } from "../components/choice.js";
import { Input, Select, Textarea } from "../components/field.js";
import { Field } from "../components/form-layout.js";
import { SegmentedControl, TokenInput } from "../components/choosers.js";
/** How much of a plan's limit is used, with when it resets. Turns amber at 80% and red when
 *  it runs out, and always says what happens next in words, not only in colour. */
export function UsageLimit({ label, used, limit, resets, format = (n) => n.toLocaleString(), action, appearance = "card", className }) {
    const tr = useLabels();
    const share = limit > 0 ? Math.min(1, used / limit) : 1;
    const tone = share >= 1 ? "danger" : share >= 0.8 ? "warning" : "default";
    const left = Math.max(0, limit - used);
    const note = tone === "danger"
        ? tr("You’ve used all {limit}.{resets}", { limit: format(limit), resets: resets ? tr(" More {resets}.", { resets }) : "" })
        : tr("{amount} left{resets}.", { amount: format(left), resets: resets ? tr(", resets {resets}", { resets }) : "" });
    return (_jsxs("div", { className: cx("nv-usage", className), "data-tone": tone, "data-appearance": appearance, children: [_jsxs("div", { className: "nv-usage__top", children: [_jsx("span", { className: "nv-usage__label", children: label }), _jsxs("span", { className: "nv-usage__nums", children: [format(used), " ", tr("of"), " ", format(limit)] })] }), _jsx("div", { className: "nv-usage__bar", role: "meter", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": limit, "aria-valuenow": Math.min(used, limit), "aria-valuetext": tr("{used} of {limit} used", { used: format(used), limit: format(limit) }), children: _jsx("span", { style: { width: `${share * 100}%` } }) }), _jsxs("div", { className: "nv-usage__foot", children: [_jsx("span", { className: "nv-usage__note", children: note }), action && tone !== "default" && action] })] }));
}
const INSTRUCTIONS_MAX = 4000;
/** A form to set up an AI agent: who it is, what it should do, which model and tools it may use,
 *  and what it knows. Pair it with a chat preview so people can try it as they change it. */
export function AgentBuilder({ value, onChange, models, tools, knowledge, onSave, saveLabel: saveLabelProp, headingLevel = 3, className }) {
    const tr = useLabels();
    const saveLabel = saveLabelProp === undefined ? tr("Save agent") : saveLabelProp;
    const H = `h${headingLevel}`;
    const id = useId();
    const set = (key, v) => onChange({ ...value, [key]: v });
    const missing = !value.name.trim() ? tr("Give the agent a name.") : !value.instructions.trim() ? tr("Write what the agent should do.") : "";
    const [tried, setTried] = useState(false);
    return (_jsxs("form", { className: cx("nv-agent-builder", className), noValidate: true, onSubmit: (e) => {
            e.preventDefault();
            setTried(true);
            if (!missing)
                onSave?.();
        }, children: [_jsxs("section", { className: "nv-agent-builder__section", "aria-labelledby": `${id}-who`, children: [_jsx(H, { id: `${id}-who`, children: tr("Who it is") }), _jsx(Field, { label: tr("Name"), error: tried && !value.name.trim() ? tr("Give the agent a name.") : undefined, children: _jsx(Input, { value: value.name, placeholder: tr("Stock helper"), onChange: (e) => set("name", e.target.value) }) }), _jsx(Field, { label: tr("Description"), description: tr("One line people see before they start a chat."), children: _jsx(Input, { value: value.description, placeholder: tr("Keeps an eye on stock and drafts reorders"), onChange: (e) => set("description", e.target.value) }) })] }), _jsxs("section", { className: "nv-agent-builder__section", "aria-labelledby": `${id}-what`, children: [_jsx(H, { id: `${id}-what`, children: tr("What it does") }), _jsx(Field, { label: tr("Instructions"), description: `Say what it should do, what it must never do, and how it should sound. ${value.instructions.length.toLocaleString()} of ${INSTRUCTIONS_MAX.toLocaleString()} characters.`, error: tried && !value.instructions.trim() ? tr("Write what the agent should do.") : undefined, children: _jsx(Textarea, { rows: 6, maxLength: INSTRUCTIONS_MAX, value: value.instructions, placeholder: tr("You help a small textile studio. Check stock every morning…"), onChange: (e) => set("instructions", e.target.value) }) }), _jsxs("div", { className: "nv-agent-builder__field", children: [_jsx("label", { htmlFor: `${id}-starters`, className: "nv-label", children: tr("Conversation starters") }), _jsx(TokenInput, { id: `${id}-starters`, "aria-describedby": `${id}-starters-d`, placeholder: tr("What’s running low this week?"), tokens: value.starters.map((s) => ({ id: s, label: s })), onAdd: (t) => {
                                    if (value.starters.includes(t) || value.starters.length >= 4)
                                        return false;
                                    set("starters", [...value.starters, t]);
                                }, onRemove: (s) => set("starters", value.starters.filter((x) => x !== s)) }), _jsx("p", { id: `${id}-starters-d`, className: "nv-agent-builder__hint", children: tr("Up to 4. Press Enter after each one.") })] })] }), _jsxs("section", { className: "nv-agent-builder__section", "aria-labelledby": `${id}-how`, children: [_jsx(H, { id: `${id}-how`, children: tr("Model and tools") }), _jsx(Field, { label: tr("Model"), children: _jsx(Select, { value: value.model, onChange: (e) => set("model", e.target.value), children: models.map((m) => (_jsx("option", { value: m.id, children: m.label }, m.id))) }) }), _jsxs("fieldset", { className: "nv-agent-builder__tools", children: [_jsx("legend", { className: "nv-label", children: tr("Tools it may use") }), tools.map((t) => (_jsxs("div", { className: "nv-agent-builder__tool", "data-on": value.tools.includes(t.id) || undefined, children: [t.icon && _jsx(Icon, { name: t.icon }), _jsx(Checkbox, { label: _jsxs("span", { className: "nv-agent-builder__tool-text", children: [_jsx("strong", { children: t.label }), t.description && _jsx("span", { children: t.description })] }), checked: value.tools.includes(t.id), onChange: (e) => set("tools", e.target.checked ? [...value.tools, t.id] : value.tools.filter((x) => x !== t.id)) })] }, t.id)))] })] }), knowledge && (_jsxs("section", { className: "nv-agent-builder__section", "aria-labelledby": `${id}-know`, children: [_jsx(H, { id: `${id}-know`, children: tr("What it knows") }), knowledge] })), onSave && (_jsxs("div", { className: "nv-agent-builder__foot", children: [tried && missing && (_jsx("p", { className: "nv-agent-builder__error", role: "alert", children: missing })), _jsx(Button, { type: "submit", variant: "primary", children: saveLabel })] }))] }));
}
const WEATHER_WORD = { sun: label("Clear"), "cloud-sun": label("Partly cloudy"), cloud: label("Cloudy"), "cloud-rain": label("Rain"), snow: label("Snow"), wind: label("Windy") };
/** The weather for a place, as an assistant answers it in chat: now, the next hours and the week. */
export function WeatherCard({ location, updated, unit = "C", now, high, low, details, hourly, daily, className }) {
    const tr = useLabels();
    const t = (n) => `${Math.round(n)}°`;
    const span = daily?.length ? { min: Math.min(...daily.map((d) => d.low)), max: Math.max(...daily.map((d) => d.high)) } : null;
    return (_jsxs("article", { className: cx("nv-answer", "nv-weather", className), "aria-label": tr("Weather in {location}", { location }), "data-kind": now.kind, children: [_jsxs("header", { className: "nv-weather__now", children: [_jsxs("div", { children: [_jsxs("p", { className: "nv-weather__place", children: [_jsx(Icon, { name: "location" }), " ", location] }), _jsxs("p", { className: "nv-weather__temp", children: [t(now.temp), _jsx("span", { className: "nv-sr-only", children: unit }), _jsx("span", { className: "nv-weather__unit", "aria-hidden": "true", children: unit })] }), _jsxs("p", { className: "nv-weather__cond", children: [now.label ?? tr(WEATHER_WORD[now.kind]), tr(". High"), " ", t(high), tr(", low"), " ", t(low), now.feelsLike !== undefined && tr(", feels like {temperature}", { temperature: t(now.feelsLike) }), "."] })] }), _jsx(Icon, { name: now.kind, className: "nv-weather__big" })] }), details && details.length > 0 && (_jsx("dl", { className: "nv-weather__details", children: details.map((d) => (_jsxs("div", { children: [_jsxs("dt", { children: [d.icon && _jsx(Icon, { name: d.icon }), d.label] }), _jsx("dd", { children: d.value })] }, d.label))) })), hourly && hourly.length > 0 && (_jsx("ol", { tabIndex: 0, className: "nv-weather__hours", "aria-label": tr("Next hours"), children: hourly.map((h) => (_jsxs("li", { children: [_jsx("span", { className: "nv-weather__h-time", children: h.time }), _jsx(Icon, { name: h.kind, label: tr(WEATHER_WORD[h.kind]) }), _jsx("span", { className: "nv-weather__h-temp", children: t(h.temp) }), h.rain !== undefined && h.rain > 0 && _jsxs("span", { className: "nv-weather__rain", children: [h.rain, tr("% rain")] })] }, h.time))) })), daily && span && (_jsx("ol", { className: "nv-weather__days", "aria-label": tr("This week"), children: daily.map((d) => (_jsxs("li", { children: [_jsx("span", { className: "nv-weather__day", children: d.day }), _jsx(Icon, { name: d.kind, label: tr(WEATHER_WORD[d.kind]) }), _jsx("span", { className: "nv-weather__lo", children: t(d.low) }), _jsx("span", { className: "nv-weather__range", "aria-hidden": "true", children: _jsx("span", { style: {
                                    insetInlineStart: `${((d.low - span.min) / Math.max(1, span.max - span.min)) * 100}%`,
                                    insetInlineEnd: `${100 - ((d.high - span.min) / Math.max(1, span.max - span.min)) * 100}%`,
                                } }) }), _jsx("span", { className: "nv-weather__hi", children: t(d.high) })] }, d.day))) })), updated && _jsx("footer", { className: "nv-answer__foot", children: updated })] }));
}
function Spark({ data, label, tone }) {
    const id = useId();
    if (data.length < 2)
        return null;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const pad = (max - min) * 0.1 || 1;
    const x = (i) => (i / (data.length - 1)) * 300;
    const y = (v) => 100 - ((v - min + pad) / (max - min + pad * 2)) * 100;
    const line = data.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
    return (_jsxs("svg", { className: "nv-stock__chart", viewBox: "0 0 300 100", preserveAspectRatio: "none", role: "img", "aria-label": label, "data-tone": tone, children: [_jsx("defs", { children: _jsxs("linearGradient", { id: id, x1: "0", x2: "0", y1: "0", y2: "1", children: [_jsx("stop", { offset: "0", stopColor: "currentColor", stopOpacity: "0.18" }), _jsx("stop", { offset: "1", stopColor: "currentColor", stopOpacity: "0" })] }) }), _jsx("line", { x1: "0", x2: "300", y1: y(data[0]), y2: y(data[0]), className: "nv-stock__base", vectorEffect: "non-scaling-stroke" }), _jsx("path", { d: `${line}L300,100L0,100Z`, fill: `url(#${id})` }), _jsx("path", { d: line, fill: "none", stroke: "currentColor", strokeWidth: "2", vectorEffect: "non-scaling-stroke", strokeLinejoin: "round" })] }));
}
/** A share price as an assistant answers it in chat: price, change, a chart by range and key
 *  figures. Show the data's source and delay with it. */
export function StockCard({ symbol, name, series, defaultRange, currency = "INR", stats, source, locale, className }) {
    const tr = useLabels();
    const ranges = Object.keys(series);
    const [range, setRange] = useState(defaultRange ?? ranges[0]);
    const data = series[range] ?? [];
    const first = data[0] ?? 0;
    const last = data[data.length - 1] ?? 0;
    const change = last - first;
    const pct = first ? (change / first) * 100 : 0;
    const tone = change >= 0 ? "up" : "down";
    const money = (n) => n.toLocaleString(locale, { style: "currency", currency, maximumFractionDigits: 2 });
    return (_jsxs("article", { className: cx("nv-answer", "nv-stock", className), "aria-label": tr("{name} share price", { name }), children: [_jsxs("header", { className: "nv-stock__head", children: [_jsxs("div", { children: [_jsxs("p", { className: "nv-stock__name", children: [_jsx("strong", { children: symbol }), " ", name] }), _jsx("p", { className: "nv-stock__price", children: money(last) }), _jsxs("p", { className: "nv-stock__change", "data-tone": tone, children: [_jsx(Icon, { name: tone === "up" ? "trending-up" : "trending-down" }), change >= 0 ? tr("Up") : tr("Down"), " ", money(Math.abs(change)), " (", Math.abs(pct).toFixed(2), tr("%) over"), " ", range] })] }), _jsx(SegmentedControl, { size: "sm", label: tr("Range"), options: ranges.map((r) => ({ value: r, label: r })), value: range, onValueChange: setRange })] }), _jsx(Spark, { data: data, tone: tone, label: tr("{symbol} over {range}: from {first} to {last}, low {low}, high {high}.", { symbol, range, first: money(first), last: money(last), low: money(Math.min(...data)), high: money(Math.max(...data)) }) }), stats && stats.length > 0 && (_jsx("dl", { className: "nv-stock__stats", children: stats.map((s) => (_jsxs("div", { children: [_jsx("dt", { children: s.label }), _jsx("dd", { children: s.value })] }, s.label))) })), source && _jsx("footer", { className: "nv-answer__foot", children: source })] }));
}
/** Places as an assistant answers them in chat: a numbered list beside a simple drawn map of where
 *  they are. The list is the accessible way in; the map repeats it for people who look. */
export function PlacesCard({ places, title, source, className }) {
    const tr = useLabels();
    const [chosen, setChosen] = useState(places[0]?.id ?? null);
    const lats = places.map((p) => p.lat);
    const lngs = places.map((p) => p.lng);
    const box = { n: Math.max(...lats), s: Math.min(...lats), e: Math.max(...lngs), w: Math.min(...lngs) };
    const px = (p) => 8 + ((p.lng - box.w) / Math.max(1e-6, box.e - box.w)) * 84;
    const py = (p) => 12 + ((box.n - p.lat) / Math.max(1e-6, box.n - box.s)) * 76;
    return (_jsxs("article", { className: cx("nv-answer", "nv-places", className), "aria-label": title, children: [_jsxs("header", { className: "nv-places__head", children: [_jsx("h3", { children: title }), _jsx("span", { children: places.length === 1 ? tr("1 place") : tr("{count} places", { count: places.length }) })] }), _jsxs("div", { className: "nv-places__body", children: [_jsxs("div", { className: "nv-places__map", "aria-hidden": "true", children: [_jsxs("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", children: [_jsx("path", { d: "M0 30 Q30 22 55 38 T100 34", className: "nv-places__road" }), _jsx("path", { d: "M0 72 Q40 64 62 78 T100 70", className: "nv-places__road" }), _jsx("path", { d: "M28 0 Q34 40 24 100", className: "nv-places__road" }), _jsx("path", { d: "M74 0 Q66 50 80 100", className: "nv-places__road" }), _jsx("path", { d: "M0 88 Q20 80 44 92 L44 100 L0 100Z", className: "nv-places__water" })] }), places.map((p, i) => (_jsx("span", { className: "nv-places__pin", "data-on": chosen === p.id || undefined, style: { left: `${px(p)}%`, top: `${py(p)}%` }, onClick: () => setChosen(p.id), children: _jsx("span", { children: i + 1 }) }, p.id)))] }), _jsx("ol", { className: "nv-places__list", children: places.map((p, i) => (_jsxs("li", { "data-on": chosen === p.id || undefined, children: [_jsxs("button", { type: "button", "aria-pressed": chosen === p.id, onClick: () => setChosen(p.id), onFocus: () => setChosen(p.id), children: [_jsx("span", { className: "nv-places__n", "aria-hidden": "true", children: i + 1 }), _jsxs("span", { className: "nv-places__text", children: [_jsx("strong", { children: p.name }), _jsx("span", { className: "nv-places__meta", children: [
                                                        p.rating !== undefined ? tr("{stars} stars{reviews}", { stars: p.rating.toFixed(1), reviews: p.reviews ? ` (${p.reviews.toLocaleString()})` : "" }) : "",
                                                        p.category,
                                                        p.distance,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(", ") }), (p.open !== undefined || p.address) && (_jsxs("span", { className: "nv-places__meta", children: [p.open !== undefined && _jsx("span", { "data-open": p.open, children: p.open ? tr("Open now") : tr("Closed now") }), p.open !== undefined && p.address && ". ", p.address] }))] })] }), p.href && (_jsx("a", { className: "nv-places__go", href: p.href, target: "_blank", rel: "noreferrer", "aria-label": tr("Directions to {name} (opens in a new tab)", { name: p.name }), children: _jsx(Icon, { name: "arrow-up-right" }) }))] }, p.id))) })] }), source && _jsx("footer", { className: "nv-answer__foot", children: source })] }));
}
