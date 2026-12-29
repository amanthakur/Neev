"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  toast,
} from "@amanthakur/neev";

export default function DropdownMenuDemo() {
  const [pinned, setPinned] = useState(true);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger icon="more">Order actions</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>NV-4821</DropdownMenuLabel>
        <DropdownMenuItem icon="pen" shortcut="E" onSelect={() => toast("Editing NV-4821")}>Edit</DropdownMenuItem>
        <DropdownMenuItem icon="copy">Duplicate</DropdownMenuItem>
        <DropdownMenuItem icon="download">Download invoice</DropdownMenuItem>
        <DropdownMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>Pin to top</DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon="trash" tone="danger">Delete order</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
