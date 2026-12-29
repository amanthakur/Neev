"use client";

import { useState } from "react";
import { Button, Field, FormActions, FormLayout, FormSection, Input, Select, Switch, Textarea, useDone } from "@amanthakur/neev";

export default function FormLayoutDemo() {
  const [saved, markSaved] = useDone();
  const [error, setError] = useState<string>();
  return (
    <FormLayout
      className="demo-wide"
      onSubmit={(e) => {
        e.preventDefault();
        const email = String(new FormData(e.currentTarget).get("email") ?? "");
        if (!email.includes("@")) return setError("Enter the whole email address, like orders@example.com.");
        setError(undefined);
        markSaved();
      }}
    >
      <FormSection title="Shop" description="Shown on invoices and packing slips.">
        <Field label="Shop name">
          <Input name="shop" defaultValue="Neev" />
        </Field>
        <Field label="Order email" error={error}>
          <Input name="email" type="email" defaultValue="orders" />
        </Field>
        <Field label="Currency" description="Prices show in this currency." wide>
          <Select name="currency" defaultValue="inr">
            <option value="inr">Indian rupee (₹)</option>
            <option value="usd">US dollar ($)</option>
          </Select>
        </Field>
      </FormSection>
      <FormSection title="Packing" description="What the packer sees.">
        <Field label="Slip footer" wide>
          <Textarea name="footer" defaultValue="Thank you for supporting hand block printing." />
        </Field>
        <Field label="Gift wrap by default">
          <Switch name="gift" />
        </Field>
      </FormSection>
      <FormActions>
        <Button type="reset" variant="ghost">Reset</Button>
        <Button type="submit" variant="primary" done={saved && "Saved"}>Save settings</Button>
      </FormActions>
    </FormLayout>
  );
}
