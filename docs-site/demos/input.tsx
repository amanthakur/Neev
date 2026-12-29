"use client";

import { Button, Input, Label, Text } from "@amanthakur/neev";

export default function InputDemo() {
  return (
    <div className="demo-stack">
      <div className="demo-field">
        <Label htmlFor="shop">Shop name</Label>
        <Input id="shop" placeholder="Neev" />
      </div>
      <div className="demo-field">
        <Label htmlFor="find">Search orders</Label>
        <Input id="find" type="search" icon="search" placeholder="Name, city or order number" />
      </div>
      <div className="demo-field">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" defaultValue="hello@" aria-invalid aria-describedby="email-error" />
        <p id="email-error" className="demo-error">Enter the whole email address, like hello@example.com.</p>
      </div>
      <div className="demo-field">
        <Text tone="muted">Every size lines up with the button of the same size.</Text>
        {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
          <div key={size} className="demo-row">
            <Input size={size} icon="search" placeholder={`Search, ${size}`} aria-label={`Search, ${size}`} />
            <Button size={size}>Search</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
