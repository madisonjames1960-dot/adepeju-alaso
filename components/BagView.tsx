"use client";

import { useState } from "react";
import { naira, waLink } from "@/lib/data";
import { useCatalog } from "./CatalogProvider";
import { bagTotal, count, describeItem, itemKey, itemName, lineTotal, orderMessage, parseCustomer, type Customer } from "@/lib/order";
import { useBag } from "./BagProvider";
import Figure from "./Figure";
import Swatch from "./Swatch";

const PAYSTACK_ON = process.env.NEXT_PUBLIC_PAYSTACK_ENABLED === "1";
const EMPTY: Customer = { name: "", phone: "", email: "", address: "", note: "" };

export default function BagView() {
  const { items, ready, setCount, remove } = useBag();
  const cat = useCatalog();
  const { looks: LOOKS, fabrics: FABRICS } = cat;
  const [c, setC] = useState<Customer>(EMPTY);
  const [err, setErr] = useState<{ field?: keyof Customer; text: string }>({ text: "" });
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState<"paystack" | "whatsapp">("whatsapp");

  const total = bagTotal(items, cat);
  const canPay = PAYSTACK_ON && total !== undefined && items.length > 0;
  const useCard = canPay && method === "paystack";

  const check = (needEmail: boolean) => {
    const r = parseCustomer(c, needEmail);
    if (!r.ok) {
      setErr({ field: r.field, text: r.error });
      document.getElementById(`c-${r.field}`)?.focus();
      return null;
    }
    setErr({ text: "" });
    return r.customer;
  };

  const sendWhatsApp = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const cust = check(false);
    if (!cust) {
      e.preventDefault();
      return;
    }
    e.currentTarget.href = waLink(
      orderMessage(items, cust, cat, total !== undefined ? "I will pay on WhatsApp. Please send me your account details." : "Once you send the price, I will pay on WhatsApp.")
    );
  };

  const pay = async () => {
    const cust = check(true);
    if (!cust) return;
    setBusy(true);
    try {
      const r = await fetch("/api/checkout/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, customer: cust }),
      });
      const d = await r.json();
      if (!r.ok || !d.authorization_url) throw new Error(d.error || "Payment could not start.");
      window.location.assign(d.authorization_url);
    } catch (x) {
      setErr({ text: `${(x as Error).message} Try again, or send the order on WhatsApp.` });
      setBusy(false);
    }
  };

  if (!ready) return <p className="bag__loading">Opening your bag…</p>;

  if (!items.length)
    return (
      <div className="bag__empty">
        <p>Your bag is empty. Pick a look on the runway or a fabric by the yard.</p>
        <a className="btn" href="/shop/">
          Go to the shop
        </a>
      </div>
    );

  const field = (k: keyof Customer, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="form-field" htmlFor={`c-${k}`}>
      <span>{label}</span>
      <input
        id={`c-${k}`}
        value={c[k]}
        onChange={(e) => setC({ ...c, [k]: e.target.value })}
        aria-invalid={err.field === k || undefined}
        aria-describedby={err.field === k ? "checkout-error" : undefined}
        {...props}
      />
    </label>
  );

  return (
    <div className="bag__grid">
      <section aria-labelledby="bag-items">
        <h2 id="bag-items" className="visually-hidden">
          Items
        </h2>
        <ul className="bag__list">
          {items.map((i) => {
            const k = itemKey(i);
            const look = i.kind === "look" ? LOOKS.find((l) => l.id === i.id) : undefined;
            const fabric = i.kind === "fabric" ? FABRICS.find((f) => f.id === i.id) : undefined;
            const t = lineTotal(i, cat);
            return (
              <li key={k} className="bag__item">
                <a className="bag__pic" href={look ? `/look/${i.id}/` : `/fabric/${i.id}/`} aria-label={itemName(i, cat)}>
                  {look && <Figure look={look} />}
                  {fabric && <Swatch fabric={fabric} scale={1.2} className={`bag-${fabric.id}`} />}
                </a>
                <div className="bag__body">
                  <p className="bag__name">{itemName(i, cat)}</p>
                  <p className="bag__desc">{describeItem(i, cat).replace(`${itemName(i, cat)}, `, "")}</p>
                  <div className="bag__row">
                    <div className="qty__ctl" role="group" aria-label={`${i.kind === "look" ? "Quantity" : "Yards"} of ${itemName(i, cat)}`}>
                      <button type="button" className="icon-btn" aria-label="One less" disabled={count(i) <= 1} onClick={() => setCount(k, count(i) - 1)}>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12 H18" /></svg>
                      </button>
                      <output className="bag__count">
                        {count(i)}
                        {i.kind === "fabric" ? " yd" : ""}
                      </output>
                      <button type="button" className="icon-btn" aria-label="One more" onClick={() => setCount(k, count(i) + 1)}>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12 H18 M12 6 V18" /></svg>
                      </button>
                    </div>
                    <span className="bag__line">{t === undefined ? "Price on WhatsApp" : naira(t)}</span>
                  </div>
                  <button type="button" className="text-btn" onClick={() => remove(k)}>
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="bag__total">
          <span>Items total</span>
          <strong>{total === undefined ? "Prices come on WhatsApp" : naira(total)}</strong>
        </p>
        <p className="bag__fine">Delivery is agreed with Adépẹ̀jú after you order.</p>
      </section>

      <section className="checkout" aria-labelledby="checkout-head">
        <h2 id="checkout-head">Where should it go?</h2>
        <div className="checkout__fields">
          {field("name", "Full name", { autoComplete: "name" })}
          {field("phone", "Phone number", { type: "tel", autoComplete: "tel", inputMode: "tel" })}
          {field("email", canPay ? "Email, for the Paystack receipt" : "Email (optional)", { type: "email", autoComplete: "email" })}
          {field("address", "Delivery address, area and state", { autoComplete: "street-address" })}
          {field("note", "Anything she should know (optional)")}
        </div>
        <p className="checkout__error" id="checkout-error" role="alert">
          {err.text}
        </p>
        {canPay && (
        <fieldset className="seg seg--wrap pay-method">
          <legend>How do you want to pay?</legend>
          <span>
            <input type="radio" name="pay" id="pay-wa" checked={!useCard} onChange={() => setMethod("whatsapp")} />
            <label htmlFor="pay-wa">On WhatsApp</label>
          </span>
          {(
            <span>
              <input type="radio" name="pay" id="pay-card" checked={useCard} onChange={() => setMethod("paystack")} />
              <label htmlFor="pay-card">Online with Paystack</label>
            </span>
          )}
        </fieldset>
        )}
        <div className="checkout__actions">
          {useCard ? (
            <button className="btn" type="button" onClick={pay} disabled={busy} aria-busy={busy}>
              {busy ? "Opening Paystack…" : `Pay ${naira(total!)} with Paystack`}
            </button>
          ) : (
            <a className="btn" href={waLink("")} target="_blank" rel="noopener" onClick={sendWhatsApp}>
              Send order and pay on WhatsApp
            </a>
          )}
        </div>
        <p className="checkout__note">
          {useCard
            ? "Paystack takes card, bank transfer and USSD. Your bag is cleared once the payment is confirmed."
            : "Your order opens in WhatsApp with everything filled in. Adépẹ̀jú confirms it and sends her account details for payment."}
        </p>
      </section>
    </div>
  );
}
