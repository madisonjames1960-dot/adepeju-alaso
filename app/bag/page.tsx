import type { Metadata } from "next";
import BagView from "@/components/BagView";

export const metadata: Metadata = { title: "Your bag | Adépẹ̀jú Aláṣọ", robots: { index: false } };

export default function BagPage() {
  return (
    <main id="main" className="bag">
      <div className="container">
        <h1>Your bag</h1>
        <BagView />
      </div>
    </main>
  );
}
