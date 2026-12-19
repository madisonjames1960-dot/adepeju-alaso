// Order rules shared by the bag (browser) and the payment routes (server).
// The server always re-prices from lib/data, so a changed price in the browser cannot lower a charge.
import { MEASUREMENTS, type Catalog } from "./data";

export type BagItem =
  | { kind: "look"; id: string; size: string; qty: number; measurements?: Record<string, string> }
  | { kind: "fabric"; id: string; yards: number; sew?: boolean };

export type Customer = { name: string; phone: string; email: string; address: string; note: string };

export const LIMITS = { qty: 20, yards: 60, items: 30, text: 300 };

export function itemKey(i: BagItem) {
  return i.kind === "look"
    ? `look:${i.id}:${i.size}:${i.measurements ? MEASUREMENTS.map((k) => i.measurements![k]).join("/") : ""}`
    : `fabric:${i.id}:${i.sew ? "sew" : ""}`;
}

export function itemName(i: BagItem, cat: Catalog) {
  return i.kind === "look" ? cat.looks.find((l) => l.id === i.id)?.name ?? i.id : cat.fabrics.find((f) => f.id === i.id)?.name ?? i.id;
}

/** Unit price in naira, or undefined if she has not set one. */
export function unitPrice(i: BagItem, cat: Catalog): number | undefined {
  const v = i.kind === "look" ? cat.looks.find((l) => l.id === i.id)?.price : cat.fabrics.find((f) => f.id === i.id)?.pricePerYard;
  return typeof v === "number" && v > 0 ? v : undefined;
}

export function count(i: BagItem) {
  return i.kind === "look" ? i.qty : i.yards;
}

export function lineTotal(i: BagItem, cat: Catalog) {
  const p = unitPrice(i, cat);
  return p === undefined ? undefined : p * count(i);
}

/** Total in naira when every line has a price; undefined otherwise. */
export function bagTotal(items: BagItem[], cat: Catalog) {
  let sum = 0;
  for (const i of items) {
    const t = lineTotal(i, cat);
    if (t === undefined) return undefined;
    sum += t;
  }
  return sum;
}

const isInt = (n: unknown, max: number) => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= max;
const clean = (s: unknown) => (typeof s === "string" ? s.trim().slice(0, LIMITS.text) : "");

/** Rebuild a bag from untrusted input. Returns the clean bag or a reason it was refused. */
export function parseBag(raw: unknown, cat: Catalog): { ok: true; items: BagItem[] } | { ok: false; error: string } {
  if (!Array.isArray(raw) || raw.length === 0) return { ok: false, error: "The bag is empty." };
  if (raw.length > LIMITS.items) return { ok: false, error: "Too many items in one order." };
  const items: BagItem[] = [];
  for (const r of raw as Record<string, unknown>[]) {
    if (r?.kind === "look") {
      const look = cat.looks.find((l) => l.id === r.id && !l.hidden);
      if (!look) return { ok: false, error: "One look in the bag no longer exists." };
      if (typeof r.size !== "string" || !look.sizes.includes(r.size)) return { ok: false, error: `Choose a size for ${look.name}.` };
      if (!isInt(r.qty, LIMITS.qty)) return { ok: false, error: `Check the quantity for ${look.name}.` };
      let measurements: Record<string, string> | undefined;
      if (r.size === "Custom") {
        const m = (r.measurements ?? {}) as Record<string, unknown>;
        measurements = {};
        for (const k of MEASUREMENTS) {
          const v = Number(m[k]);
          if (!(v > 0 && v < 100)) return { ok: false, error: `Check the ${k.toLowerCase()} measurement for ${look.name}.` };
          measurements[k] = String(v);
        }
      }
      items.push({ kind: "look", id: look.id, size: r.size, qty: r.qty as number, measurements });
    } else if (r?.kind === "fabric") {
      const f = cat.fabrics.find((x) => x.id === r.id && !x.hidden);
      if (!f) return { ok: false, error: "One fabric in the bag no longer exists." };
      if (!isInt(r.yards, LIMITS.yards)) return { ok: false, error: `Check the yards for ${f.name}.` };
      items.push({ kind: "fabric", id: f.id, yards: r.yards as number, sew: r.sew === true });
    } else {
      return { ok: false, error: "The bag has an item it cannot read." };
    }
  }
  return { ok: true, items };
}

export function parseCustomer(raw: unknown, needEmail: boolean): { ok: true; customer: Customer } | { ok: false; error: string; field: keyof Customer } {
  const r = (raw ?? {}) as Record<string, unknown>;
  const c: Customer = { name: clean(r.name), phone: clean(r.phone), email: clean(r.email), address: clean(r.address), note: clean(r.note) };
  if (c.name.length < 2) return { ok: false, field: "name", error: "Write your name." };
  const digits = c.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 14) return { ok: false, field: "phone", error: "Write a phone number we can call, like 0803 123 4567." };
  if ((needEmail || c.email) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email))
    return { ok: false, field: "email", error: "Write an email address like name@example.com. Paystack sends the receipt there." };
  if (c.address.length < 8) return { ok: false, field: "address", error: "Write the delivery address, with the area and state." };
  return { ok: true, customer: c };
}

export function describeItem(i: BagItem, cat: Catalog) {
  if (i.kind === "look") {
    const m = i.measurements ? ` (${MEASUREMENTS.map((k) => `${k} ${i.measurements![k]}`).join(", ")} in)` : "";
    return `${itemName(i, cat)}, size ${i.size}${m}, quantity ${i.qty}`;
  }
  return `${itemName(i, cat)}, ${i.yards} yards${i.sew ? ", to be sewn" : ""}`;
}

export function orderMessage(items: BagItem[], c: Customer, cat: Catalog, extra?: string) {
  const total = bagTotal(items, cat);
  return [
    "Hello Adépẹ̀jú, here is my order.",
    ...items.map((i, n) => `${n + 1}. ${describeItem(i, cat)}`),
    total !== undefined ? `Total for the items: ₦${total.toLocaleString("en-NG")} (delivery not included)` : "Please send me the prices.",
    `Name: ${c.name}`,
    `Phone: ${c.phone}`,
    c.email ? `Email: ${c.email}` : "",
    `Deliver to: ${c.address}`,
    c.note ? `Note: ${c.note}` : "",
    extra ?? "",
  ]
    .filter(Boolean)
    .join("\n");
}
