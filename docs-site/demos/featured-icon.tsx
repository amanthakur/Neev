"use client";

import { FeaturedIcon } from "@amanthakur/neev";

export default function FeaturedIconDemo() {
  return (
    <div className="demo-stack">
      <div className="demo-row">
        <FeaturedIcon icon="upload" appearance="light" />
        <FeaturedIcon icon="mail" appearance="halo" />
        <FeaturedIcon icon="zap" appearance="solid" />
        <FeaturedIcon icon="search" appearance="outline" tone="neutral" />
        <FeaturedIcon icon="layers" appearance="tile" tone="neutral" />
      </div>
      <div className="demo-row">
        <FeaturedIcon icon="info" appearance="halo" tone="info" />
        <FeaturedIcon icon="check" appearance="halo" tone="success" />
        <FeaturedIcon icon="alert" appearance="halo" tone="warning" />
        <FeaturedIcon icon="trash" appearance="halo" tone="danger" />
      </div>
      <div className="demo-row">
        <FeaturedIcon icon="bell" size="sm" />
        <FeaturedIcon icon="bell" size="md" />
        <FeaturedIcon icon="bell" size="lg" />
        <FeaturedIcon icon="bell" size="xl" />
      </div>
    </div>
  );
}
