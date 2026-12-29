"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { cx } from "../lib/cx.js";
import { useLabels } from "../lib/labels.js";
import { Icon } from "../lib/icons.js";
import { Button } from "./button.js";
import { Switch } from "./choice.js";
const on = (v, e, c) => !!e.locked?.includes(c) || !!v[e.id]?.[c];
/** Which updates reach people, and where: events in groups down the side, channels across the
 *  top. Changes apply at once, so there is no Save button. Locked channels stay on. */
export function NotificationMatrix({ groups, channels, value, onChange, defaults, label: labelProp, actions, className }) {
    const tr = useLabels();
    const label = labelProp === undefined ? tr("Notifications") : labelProp;
    const id = useId();
    const events = groups.flatMap((g) => g.events);
    const live = events.filter((e) => channels.some((c) => on(value, e, c.id))).length;
    const changed = defaults && events.some((e) => channels.some((c) => on(value, e, c.id) !== on(defaults, e, c.id)));
    const set = (e, c, next) => onChange({ ...value, [e.id]: { ...value[e.id], [c]: next } });
    return (_jsxs("div", { className: cx("nv-notify-matrix", className), children: [_jsxs("div", { className: "nv-notify-matrix__bar", children: [_jsxs("p", { className: "nv-notify-matrix__count", role: "status", children: [_jsx("strong", { children: live === 0 ? tr("All off") : tr("On") }), " ", live, " ", tr("of"), " ", events.length, " ", tr("notifications")] }), changed && (_jsx(Button, { size: "sm", variant: "ghost", icon: "undo", onClick: () => onChange(structuredClone(defaults)), children: tr("Reset to defaults") })), actions] }), _jsx("div", { className: "nv-notify-matrix__scroll", children: _jsxs("table", { "aria-label": label, children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: tr("Notification") }), channels.map((c) => (_jsxs("th", { scope: "col", className: "nv-notify-matrix__channel", children: [c.icon && _jsx(Icon, { name: c.icon }), c.label] }, c.id)))] }) }), groups.map((g, gi) => (_jsxs("tbody", { children: [_jsx("tr", { children: _jsx("th", { scope: "colgroup", colSpan: channels.length + 1, className: "nv-notify-matrix__group", id: `${id}-g${gi}`, children: g.title }) }), g.events.map((e) => (_jsxs("tr", { children: [_jsxs("th", { scope: "row", className: "nv-notify-matrix__event", children: [_jsx("span", { children: e.label }), e.description && _jsx("span", { className: "nv-notify-matrix__desc", children: e.description })] }), channels.map((c) => {
                                            const locked = !!e.locked?.includes(c.id);
                                            return (_jsxs("td", { className: "nv-notify-matrix__cell", children: [_jsx(Switch, { size: "sm", checked: on(value, e, c.id), disabled: locked, "aria-label": tr("{update} by {channel}{locked}", { update: e.label, channel: c.label, locked: locked ? tr(", always on") : "" }), title: locked ? tr("{label} is always on for this", { label: c.label }) : undefined, onCheckedChange: (next) => set(e, c.id, next) }), locked && _jsx(Icon, { name: "lock", className: "nv-notify-matrix__lock" })] }, c.id));
                                        })] }, e.id)))] }, g.title)))] }) })] }));
}
