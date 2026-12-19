import type { Metadata } from "next";
import { Suspense } from "react";
import OrderStatus from "@/components/OrderStatus";

export const metadata: Metadata = { title: "Your order | Adépẹ̀jú Aláṣọ", robots: { index: false } };

export default function OrderPage() {
  return (
    <main id="main" className="bag">
      <div className="container">
        <Suspense fallback={<p>Checking your payment…</p>}>
          <OrderStatus />
        </Suspense>
      </div>
    </main>
  );
}
