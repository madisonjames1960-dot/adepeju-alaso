import type { Metadata } from "next";
import ShopGrid from "@/components/ShopGrid";

export const metadata: Metadata = {
  title: "Shop | Adépẹ̀jú Aláṣọ",
  description: "Every ready-to-wear look by Adépẹ̀jú Aláṣọ: bubus, gowns, dresses and sets. Pick your size and order on WhatsApp.",
};

export default function Shop() {
  return (
    <main id="main" className="shop">
      <div className="container shop__top">
        <h1>Every look, ready to wear.</h1>
        <p className="lead">Tap any piece to see it close, choose a size and order.</p>
      </div>
      <ShopGrid />
    </main>
  );
}
