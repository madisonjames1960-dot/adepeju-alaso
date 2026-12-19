import { NextResponse } from "next/server";
import { bagTotal, parseBag, parseCustomer } from "@/lib/order";
import { getPublicCatalog } from "@/lib/catalog";

// Starts a Paystack payment. The amount is worked out here from the shop's own prices,
// never taken from the browser.
export async function POST(req: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "Card payment is not switched on yet." }, { status: 503 });

  let body: { items?: unknown; customer?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "The order could not be read." }, { status: 400 });
  }
  const cat = await getPublicCatalog();
  const bag = parseBag(body.items, cat);
  if (!bag.ok) return NextResponse.json({ error: bag.error }, { status: 400 });
  const cust = parseCustomer(body.customer, true);
  if (!cust.ok) return NextResponse.json({ error: cust.error }, { status: 400 });
  const total = bagTotal(bag.items, cat);
  if (total === undefined || total <= 0)
    return NextResponse.json({ error: "Some items have no price yet, so this order goes through WhatsApp." }, { status: 400 });

  const origin = process.env.SITE_URL || new URL(req.url).origin;
  const reference = `AA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const r = await fetch(`${process.env.PAYSTACK_API || "https://api.paystack.co"}/transaction/initialize`, {
    method: "POST",
    headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: cust.customer.email,
      amount: total * 100, // kobo
      currency: "NGN",
      reference,
      callback_url: `${origin}/order/?reference=${reference}`,
      metadata: { customer: cust.customer, items: bag.items, expected_kobo: total * 100 },
    }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d?.status) return NextResponse.json({ error: "Paystack did not accept the order." }, { status: 502 });
  return NextResponse.json({ authorization_url: d.data.authorization_url, reference });
}
