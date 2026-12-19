import { NextResponse } from "next/server";
import { bagTotal, describeItem, parseBag } from "@/lib/order";
import { getCatalog } from "@/lib/catalog";

// Confirms a payment with Paystack before the site calls it paid.
export async function GET(req: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return NextResponse.json({ ok: false, error: "Card payment is not switched on yet." }, { status: 503 });
  const reference = new URL(req.url).searchParams.get("reference") ?? "";
  if (!/^AA-[A-Z0-9]+-[A-Z0-9]{4}$/.test(reference)) return NextResponse.json({ ok: false, error: "That order number is not valid." }, { status: 400 });

  const r = await fetch(`${process.env.PAYSTACK_API || "https://api.paystack.co"}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` },
    cache: "no-store",
  });
  const d = await r.json().catch(() => ({}));
  const t = d?.data;
  if (!r.ok || !t) return NextResponse.json({ ok: false, error: "Paystack could not find this payment." }, { status: 404 });

  const cat = await getCatalog();
  const bag = parseBag(t.metadata?.items, cat);
  const expected = bag.ok ? bagTotal(bag.items, cat) : undefined;
  const paid = t.status === "success" && t.currency === "NGN" && expected !== undefined && t.amount >= expected * 100;
  return NextResponse.json({
    ok: paid,
    status: t.status,
    reference,
    amount: t.amount / 100,
    name: t.metadata?.customer?.name ?? "",
    items: bag.ok ? bag.items.map((i) => describeItem(i, cat)) : [],
    error: paid ? undefined : t.status === "success" ? "The amount paid does not match the order. Adépẹ̀jú will check it." : "This payment was not completed.",
  });
}
