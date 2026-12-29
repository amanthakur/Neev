"use client";

import { Tabs, TabsList, TabsPanel, TabsTrigger } from "@amanthakur/neev";

export default function TabsDemo() {
  return (
    <div className="demo-stack demo-wide">
      <Tabs defaultValue="week">
        <TabsList aria-label="Period">
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger value="week">Week</TabsTrigger>
          <TabsTrigger value="month">Month</TabsTrigger>
        </TabsList>
        <TabsPanel value="day">32 orders today.</TabsPanel>
        <TabsPanel value="week">218 orders this week.</TabsPanel>
        <TabsPanel value="month">1,204 orders this month.</TabsPanel>
      </Tabs>
      <Tabs defaultValue="overview" variant="line">
        <TabsList aria-label="Order sections">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="items">Items</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <TabsPanel value="overview">Paid on 13 Dec, shipping to Kolkata.</TabsPanel>
        <TabsPanel value="items">Sanganeri table runner × 3.</TabsPanel>
        <TabsPanel value="history">Created, paid, packed.</TabsPanel>
      </Tabs>
    </div>
  );
}
