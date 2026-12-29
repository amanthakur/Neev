"use client";

import { Button, TopBar, TopBarActions, TopBarTitle } from "@amanthakur/neev";

export default function TopBarDemo() {
  return (
    <div className="demo-frame">
      <TopBar>
        <TopBarTitle description="December 2026, all channels">Orders</TopBarTitle>
        <TopBarActions>
          <Button size="sm" icon="download">Export</Button>
          <Button size="sm" variant="primary" icon="plus">New order</Button>
        </TopBarActions>
      </TopBar>
    </div>
  );
}
