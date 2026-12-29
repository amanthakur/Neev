"use client";

import { PlacesCard } from "@amanthakur/neev";

export default function PlacesCardDemo() {
  return (
    <div className="demo-wide">
      <PlacesCard
        title="Dye suppliers near Sanganer"
        source="Example places with made-up details."
        places={[
          { id: "1", name: "Indigo Vat House", category: "Natural dyes", rating: 4.6, reviews: 212, distance: "1.2 km", open: true, address: "Gate 3, Industrial Area", lat: 26.81, lng: 75.79, href: "https://example.com/maps/1" },
          { id: "2", name: "Kesari Colours", category: "Dyes and mordants", rating: 4.3, reviews: 88, distance: "2.4 km", open: true, lat: 26.83, lng: 75.81 },
          { id: "3", name: "Bagru Pigment Co.", category: "Pigments", rating: 4.1, distance: "5.8 km", open: false, lat: 26.8, lng: 75.73 },
        ]}
      />
    </div>
  );
}
