"use client";

import { Carousel } from "@amanthakur/neev";

const ITEMS = [
  { name: "Indigo dabu bedsheet", price: "₹3,200", hue: "#1f2a5c" },
  { name: "Kantha quilt", price: "₹6,800", hue: "#8c2f2b" },
  { name: "Sanganeri table runner", price: "₹1,450", hue: "#c9a227" },
  { name: "Bagru cushion covers", price: "₹2,400", hue: "#3f5a3c" },
  { name: "Hand-printed stole", price: "₹1,200", hue: "#5f7fbf" },
];

export default function CarouselDemo() {
  return (
    <div className="demo-wide">
      <Carousel label="Best sellers" perView={3}>
        {ITEMS.map((i) => (
          <article key={i.name} className="demo-product">
            <div className="demo-product__img" style={{ background: i.hue }} aria-hidden="true" />
            <h3>{i.name}</h3>
            <p>{i.price}</p>
          </article>
        ))}
      </Carousel>
    </div>
  );
}
