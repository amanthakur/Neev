"use client";

import { Icon, Inline, Tile } from "@amanthakur/neev";

export default function TileDemo() {
  return (
    <Inline gap="m" wrap>
      <Tile size="xl" background="accent" label="Quilts"><Icon name="layers" /></Tile>
      <Tile size="lg" background="info" label="Shipping"><Icon name="box" /></Tile>
      <Tile size="md" background="success" label="Paid"><Icon name="rupee" /></Tile>
      <Tile size="sm" background="warning" label="Stock"><Icon name="tag" /></Tile>
      <Tile size="lg" label="Festival">🪔</Tile>
      <Tile size="lg" background="inverse" label="Studio"><Icon name="home" /></Tile>
    </Inline>
  );
}
