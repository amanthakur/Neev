"use client";

// Example 404 page: say what happened, then give the likely next steps.
import { Button, FeaturedIcon, Icon, Input, type IconName } from "neev";
import "./missing.css";

const places: { href: string; icon: IconName; title: string; text: string }[] = [
  { href: "../dashboard/", icon: "grid", title: "Studio overview", text: "Revenue, orders and stock at a glance." },
  { href: "../assistant/", icon: "spark", title: "Ask Neev", text: "Ask about an order or a number." },
  { href: "../settings/", icon: "settings", title: "Settings", text: "Your profile and notifications." },
];

export function NotFound() {
  return (
    <main className="nf">
      <FeaturedIcon icon="search" appearance="outline" tone="neutral" size="lg" />
      <p className="nf__code">Error 404</p>
      <h1>We can’t find that page</h1>
      <p className="nf__lead">The link may be old, or the page has moved. Search for it, or start from one of these.</p>
      <form className="nf__search" role="search" onSubmit={(e) => e.preventDefault()}>
        <Input type="search" icon="search" aria-label="Search the studio" placeholder="Search the studio" />
        <Button type="submit" variant="primary">Search</Button>
      </form>
      <ul className="nf__places">
        {places.map((p) => (
          <li key={p.href}>
            <a href={p.href}>
              <Icon name={p.icon} />
              <span>
                <strong>{p.title}</strong>
                <span>{p.text}</span>
              </span>
              <Icon name="chevron-right" />
            </a>
          </li>
        ))}
      </ul>
      <Button variant="ghost" icon="chevron-left" onClick={() => history.back()}>Go back</Button>
    </main>
  );
}
