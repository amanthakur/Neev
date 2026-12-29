"use client";

import { Icon } from "../lib/icons.tsx";
import { useLabels } from "../lib/labels.tsx";

/** The remove button of a Badge. Apart, so a badge without one still renders on the server. */
export function RemoveBadge({ name, onRemove }: { name?: string; onRemove: () => void }) {
  const tr = useLabels();
  return (
    <button type="button" className="nv-badge__remove" aria-label={name ? tr("Remove {name}", { name }) : tr("Remove item")} onClick={onRemove}>
      <Icon name="close" />
    </button>
  );
}
