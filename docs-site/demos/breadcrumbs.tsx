"use client";

import { Breadcrumbs, Stack } from "@amanthakur/neev";

export default function BreadcrumbsDemo() {
  return (
    <Stack gap="l">
      <Breadcrumbs items={[{ label: "Shop", href: "#" }, { label: "Products", href: "#" }, { label: "Indigo dabu quilt" }]} />
      <Breadcrumbs
        label="Breadcrumbs, folded"
        maxItems={4}
        items={[
          { label: "Shop", href: "#" },
          { label: "Products", href: "#" },
          { label: "Textiles", href: "#" },
          { label: "Quilts", href: "#" },
          { label: "Indigo", href: "#" },
          { label: "Double, dabu print" },
        ]}
      />
    </Stack>
  );
}
