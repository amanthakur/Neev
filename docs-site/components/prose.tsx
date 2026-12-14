import type { ReactNode } from "react";

export function PageHeader({ title, lede, children }: { title: string; lede?: ReactNode; children?: ReactNode }) {
  return (
    <header className="page-header">
      <h1>{title}</h1>
      {lede && <p className="lede">{lede}</p>}
      {children}
    </header>
  );
}

export function Section({ title, id, children }: { title: string; id: string; children: ReactNode }) {
  return (
    <section className="section" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>{title}</h2>
      {children}
    </section>
  );
}

export function PropsTable({ component, extendsFrom, rows }: { component: string; extendsFrom?: string; rows: { name: string; type: string; default?: string; description: string }[] }) {
  return (
    <div className="props">
      <h3>{component}</h3>
      {extendsFrom && <p className="muted">Also takes every prop of <code>{extendsFrom}</code>.</p>}
      <div className="props__scroll" role="region" aria-label={`${component} props`} tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Prop</th>
              <th scope="col">Type</th>
              <th scope="col">Default</th>
              <th scope="col">What it does</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name}>
                <th scope="row"><code>{r.name}</code></th>
                <td><code className="type">{r.type}</code></td>
                <td><code>{r.default ?? "–"}</code></td>
                <td>{r.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
