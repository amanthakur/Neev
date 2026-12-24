import type { ReactNode } from "react";

/** A plain table for foundation pages: the first column names the row. */
export function SpecTable({ label, head, rows }: { label: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="props__scroll" role="region" aria-label={`${label}, table`} tabIndex={0}>
      <table className="token-table spec-table">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) =>
                j === 0 ? (
                  <th key={j} scope="row">
                    {c}
                  </th>
                ) : (
                  <td key={j}>{c}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A pair of guidance boxes: what to do, and what to avoid. */
export function DoDont({ doThis, notThis }: { doThis: ReactNode; notThis: ReactNode }) {
  return (
    <div className="dodont">
      <div className="dodont__item" data-kind="do">
        <p className="dodont__label">Do</p>
        {doThis}
      </div>
      <div className="dodont__item" data-kind="dont">
        <p className="dodont__label">Don’t</p>
        {notThis}
      </div>
    </div>
  );
}
