"use client";

import type { ReactNode } from "react";
import {
  Avatar, AvatarGroup, BarList, BlockPrint, Breadcrumbs, Button, DateLabel, FeaturedIcon, Input, Lozenge, Pagination, ProgressCircle,
  SectionMessage, Skeleton, Spinner, StatCard, Switch, Tag, VoiceOrb, Heading, Text,
} from "neev";
import { Still } from "./home";
import type { Group } from "@/lib/content";

const STILLS: Partial<Record<Group, ReactNode>> = {
  Primitives: (
    <div className="still__stack">
      <Heading size="xl" as="p" style={{ fontFamily: '"Neev word", var(--nv-font-display)' }}>Aa नी ₹</Heading>
      <Text tone="muted">Type, space and layout</Text>
    </div>
  ),
  "Forms and inputs": (
    <div className="still__stack">
      <Input readOnly value="Indigo dabu quilt" aria-label="Product" />
      <div className="still__row">
        <Switch label="In stock" defaultChecked />
        <Button variant="primary">Save</Button>
      </div>
    </div>
  ),
  "Images and icons": <BlockPrint columns={4} rows={2} className="still__print" />,
  Labels: (
    <div className="still__row">
      <Lozenge tone="success">Shipped</Lozenge>
      <Lozenge tone="warning">Low stock</Lozenge>
      <Tag>Wholesale</Tag>
      <Lozenge tone="accent" bold>New</Lozenge>
      <DateLabel value="2026-12-24" />
    </div>
  ),
  "Layout and structure": (
    <div className="still__frames">
      <span />
      <span />
      <span />
      <span />
    </div>
  ),
  Loading: (
    <div className="still__row">
      <Spinner size="lg" appearance="accent" />
      <div className="still__stack">
        <Skeleton style={{ height: "0.75rem", width: "9rem" }} />
        <Skeleton style={{ height: "0.75rem", width: "6rem" }} />
      </div>
    </div>
  ),
  Messages: <SectionMessage tone="success" title="214 orders imported">Every order is here, with its customer.</SectionMessage>,
  Navigation: (
    <div className="still__stack">
      <Breadcrumbs items={[{ label: "Shop", href: "#" }, { label: "Products", href: "#" }, { label: "Quilts" }]} />
      <Pagination page={2} total={4} />
    </div>
  ),
  Overlays: (
    <div className="still__dialog">
      <FeaturedIcon icon="trash" appearance="halo" tone="danger" />
      <strong>Delete this draft?</strong>
      <div className="still__row">
        <Button size="sm">Keep it</Button>
        <Button size="sm" variant="danger">Delete</Button>
      </div>
    </div>
  ),
  Status: (
    <div className="still__row">
      <ProgressCircle label="Shipped" value={0.72} />
      <AvatarGroup people={[{ name: "Meera Iyer" }, { name: "Rohan Das" }, { name: "Zoya Khan" }]} />
      <Avatar name="Kabir Rao" />
    </div>
  ),
  "Text and data": <BarList title="Orders by city" valueLabel="Orders" items={[{ label: "Mumbai", value: 312 }, { label: "Bengaluru", value: 244 }, { label: "Delhi", value: 201 }]} />,
  AI: <VoiceOrb state="speaking" name="Neev" size="md" />,
};

export function GroupStill({ group }: { group: Group }) {
  return <Still>{STILLS[group] ?? <StatCard label={group} value="Neev" />}</Still>;
}
