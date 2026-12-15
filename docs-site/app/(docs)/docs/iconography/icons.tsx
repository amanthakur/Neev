"use client";

import { Icon, iconNames } from "neev";

export function IconGrid() {
  return (
    <ul className="f-icons" aria-label={`${iconNames.length} icons`}>
      {iconNames.map((n) => (
        <li key={n}>
          <Icon name={n} />
          {n}
        </li>
      ))}
    </ul>
  );
}
