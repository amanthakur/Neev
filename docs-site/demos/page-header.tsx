"use client";

import { Breadcrumbs, Button, Combobox, Input, PageHeader } from "@amanthakur/neev";

export default function PageHeaderDemo() {
  return (
    <div className="demo-wide">
      <PageHeader
        headingLevel={2}
        breadcrumbs={<Breadcrumbs items={[{ label: "Shop", href: "#" }, { label: "Orders" }]} />}
        title="Orders"
        description="Every order from the website, the marketplace and the studio."
        actions={
          <>
            <Button icon="download">Export</Button>
            <Button variant="primary" icon="plus">New order</Button>
          </>
        }
        bottomBar={
          <>
            <Input icon="search" placeholder="Search orders" aria-label="Search orders" style={{ maxWidth: "16rem" }} />
            <div style={{ width: "12rem" }}>
              <Combobox aria-labelledby="ph-status" placeholder="Any status" options={[{ value: "paid", label: "Paid" }, { value: "shipped", label: "Shipped" }, { value: "returned", label: "Returned" }]} clearable />
              <span id="ph-status" hidden>Status</span>
            </div>
          </>
        }
      />
    </div>
  );
}
