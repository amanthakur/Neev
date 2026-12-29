"use client";

import { useId, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { Icon, type IconSource } from "../lib/icons.tsx";
import { Button } from "./button.tsx";
import { Switch } from "./choice.tsx";

export type NotificationEvent = {
  id: string;
  label: string;
  description?: string;
  /** Channels that are always on and can't be changed, like an email for a new sign-in. */
  locked?: string[];
};
export type NotificationGroup = { title: string; events: NotificationEvent[] };
export type NotificationChannel = { id: string; label: string; icon?: IconSource };
/** Which channels are on, by event: { invoicePaid: { email: true, push: false } }. */
export type NotificationValue = Record<string, Record<string, boolean>>;

export type NotificationMatrixProps = {
  groups: NotificationGroup[];
  channels: NotificationChannel[];
  value: NotificationValue;
  onChange: (value: NotificationValue) => void;
  /** Shows “Reset to defaults” while the value differs from these. */
  defaults?: NotificationValue;
  /** Names the table. */
  label?: string;
  /** Extra actions beside the count, like Send test. */
  actions?: ReactNode;
  className?: string;
};

const on = (v: NotificationValue, e: NotificationEvent, c: string) => !!e.locked?.includes(c) || !!v[e.id]?.[c];

/** Which updates reach people, and where: events in groups down the side, channels across the
 *  top. Changes apply at once, so there is no Save button. Locked channels stay on. */
export function NotificationMatrix({ groups, channels, value, onChange, defaults, label: labelProp, actions, className }: NotificationMatrixProps) {
  const tr = useLabels();
  const label = labelProp === undefined ? tr("Notifications") : labelProp;
  const id = useId();
  const events = groups.flatMap((g) => g.events);
  const live = events.filter((e) => channels.some((c) => on(value, e, c.id))).length;
  const changed = defaults && events.some((e) => channels.some((c) => on(value, e, c.id) !== on(defaults, e, c.id)));
  const set = (e: NotificationEvent, c: string, next: boolean) => onChange({ ...value, [e.id]: { ...value[e.id], [c]: next } });

  return (
    <div className={cx("nv-notify-matrix", className)}>
      <div className="nv-notify-matrix__bar">
        <p className="nv-notify-matrix__count" role="status">
          <strong>{live === 0 ? tr("All off") : tr("On")}</strong> {live} {tr("of")} {events.length} {tr("notifications")}
        </p>
        {changed && (
          <Button size="sm" variant="ghost" icon="undo" onClick={() => onChange(structuredClone(defaults))}>
            {tr("Reset to defaults")}
          </Button>
        )}
        {actions}
      </div>
      <div className="nv-notify-matrix__scroll">
        <table aria-label={label}>
          <thead>
            <tr>
              <th scope="col">{tr("Notification")}</th>
              {channels.map((c) => (
                <th key={c.id} scope="col" className="nv-notify-matrix__channel">
                  {c.icon && <Icon name={c.icon} />}
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((g, gi) => (
            <tbody key={g.title}>
              <tr>
                <th scope="colgroup" colSpan={channels.length + 1} className="nv-notify-matrix__group" id={`${id}-g${gi}`}>
                  {g.title}
                </th>
              </tr>
              {g.events.map((e) => (
                <tr key={e.id}>
                  <th scope="row" className="nv-notify-matrix__event">
                    <span>{e.label}</span>
                    {e.description && <span className="nv-notify-matrix__desc">{e.description}</span>}
                  </th>
                  {channels.map((c) => {
                    const locked = !!e.locked?.includes(c.id);
                    return (
                      <td key={c.id} className="nv-notify-matrix__cell">
                        <Switch
                          size="sm"
                          checked={on(value, e, c.id)}
                          disabled={locked}
                          aria-label={tr("{update} by {channel}{locked}", { update: e.label, channel: c.label, locked: locked ? tr(", always on") : "" })}
                          title={locked ? tr("{label} is always on for this", { label: c.label }) : undefined}
                          onCheckedChange={(next) => set(e, c.id, next)}
                        />
                        {locked && <Icon name="lock" className="nv-notify-matrix__lock" />}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  );
}
