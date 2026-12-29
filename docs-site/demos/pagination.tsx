"use client";

import { Pagination, Stack, Text } from "@amanthakur/neev";
import { useState } from "react";

export default function PaginationDemo() {
  const [page, setPage] = useState(6);
  return (
    <Stack gap="m" align="center">
      <Pagination page={page} total={24} onChange={setPage} label="Product pages" />
      <Text size="sm" tone="muted">Showing products {(page - 1) * 20 + 1}–{page * 20} of 476</Text>
    </Stack>
  );
}
