import type { Metadata } from "next";
import ShopGrid from "@/components/ShopGrid";

export const metadata: Metadata = {
  title: "Shop | Adépẹ̀jú Aláṣọ",
  description: "Every look and every fabric by Adépẹ̀jú Aláṣọ: bubus, gowns, dresses, sets, and Ankara, àdìrẹ, aṣọ-òkè and lace by the yard.",
};

export default function Shop() {
  return (
    <main id="main" className="shop">
      <div className="container shop__top">
        <h1>Every look, every cloth.</h1>
        <p className="lead">Tap any piece to see it close, choose a size and order.</p>
      </div>
      <ShopGrid />
    </main>
  );
}
