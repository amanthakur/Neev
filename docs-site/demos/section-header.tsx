"use client";

import { Button, SectionHeader, Tabs, TabsList, TabsTrigger } from "@amanthakur/neev";

export default function SectionHeaderDemo() {
  return (
    <div className="demo-wide demo-stack">
      <SectionHeader
        title="Team members"
        description="People who can see orders and change stock."
        actions={
          <>
            <Button icon="download">Export</Button>
            <Button variant="primary" icon="plus">Invite</Button>
          </>
        }
      />
      <SectionHeader title="Orders" description="13 waiting to ship." divider={false}>
        <Tabs defaultValue="all" variant="line">
          <TabsList aria-label="Order status">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="shipped">Shipped</TabsTrigger>
          </TabsList>
        </Tabs>
      </SectionHeader>
    </div>
  );
}
