"use client";

import { Input, Label } from "neev";

export default function InputDemo() {
  return (
    <div className="demo-stack">
      <div className="demo-field">
        <Label htmlFor="shop">Shop name</Label>
        <Input id="shop" placeholder="Indigo Loom" />
      </div>
      <div className="demo-field">
        <Label htmlFor="find">Search orders</Label>
        <Input id="find" type="search" icon="search" placeholder="Name, city or order number" />
      </div>
      <div className="demo-field">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" defaultValue="hello@" aria-invalid aria-describedby="email-error" />
        <p id="email-error" className="demo-error">Enter the whole email address, like hello@indigoloom.in.</p>
      </div>
    </div>
  );
}
