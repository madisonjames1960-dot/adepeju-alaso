"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { naira, waLink } from "@/lib/data";
import { useBag } from "./BagProvider";

type Result = { ok: boolean; reference?: string; amount?: number; name?: string; items?: string[]; error?: string };

export default function OrderStatus() {
  const params = useSearchParams();
  const ref = params.get("reference") || params.get("trxref") || "";
  const [res, setRes] = useState<Result | null>(null);
  const { clear } = useBag();

  useEffect(() => {
    if (!ref) {
      setRes({ ok: false, error: "There is no order number on this page." });
      return;
    }
    fetch(`/api/verify/?reference=${encodeURIComponent(ref)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d: Result) => {
        setRes(d);
        if (d.ok) clear();
      })
      .catch(() => setRes({ ok: false, error: "The payment check did not go through. Refresh this page in a minute." }));
  }, [ref, clear]);

  if (!res) return <p role="status">Checking your payment with Paystack…</p>;

  if (!res.ok)
    return (
      <div className="order-done">
        <h1>Not paid yet</h1>
        <p>{res.error}</p>
        <div className="checkout__actions">
          <a className="btn" href="/bag/">Back to your bag</a>
          <a className="btn btn--quiet" href={waLink(`Hello Adépẹ̀jú, I need help with my order ${ref}.`)} target="_blank" rel="noopener">
            Ask on WhatsApp
          </a>
        </div>
      </div>
    );

  return (
    <div className="order-done">
      <h1>Paid. Thank you, {res.name?.split(" ")[0]}.</h1>
      <p className="lead">Order {res.reference}, {naira(res.amount ?? 0)}.</p>
      <ul className="product__pieces">
        {res.items?.map((i) => <li key={i}>{i}</li>)}
      </ul>
      <p>Send your order number to Adépẹ̀jú so she can agree delivery with you.</p>
      <a
        className="btn"
        href={waLink(`Hello Adépẹ̀jú, I just paid for order ${res.reference} (${naira(res.amount ?? 0)}). Please let me know about delivery.`)}
        target="_blank"
        rel="noopener"
      >
        Send it on WhatsApp
      </a>
    </div>
  );
}
