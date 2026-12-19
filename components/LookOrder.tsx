"use client";

import { useState } from "react";
import { MEASUREMENTS, waLink, type Look } from "@/lib/data";
import Price from "./Price";
import { useBag } from "./BagProvider";

type M = Record<(typeof MEASUREMENTS)[number], string>;
const EMPTY = Object.fromEntries(MEASUREMENTS.map((m) => [m, ""])) as M;

export default function LookOrder({ look }: { look: Look }) {
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [m, setM] = useState<M>(EMPTY);
  const [error, setError] = useState("");
  const [added, setAdded] = useState("");
  const bag = useBag();

  const custom = size === "Custom";
  const filled = MEASUREMENTS.filter((k) => m[k].trim() !== "");
  const bad = MEASUREMENTS.filter((k) => m[k].trim() !== "" && !(Number(m[k]) > 0 && Number(m[k]) < 100));

  const message = () => {
    const lines = [
      `Hello Adépẹ̀jú, I would like to order "${look.name}".`,
      `Pieces: ${look.pieces.join(", ")}`,
      `Size: ${size || "not chosen yet"}`,
      `Quantity: ${qty}`,
    ];
    if (custom && filled.length) {
      lines.push("Measurements (inches):");
      filled.forEach((k) => lines.push(`${k}: ${m[k].trim()}`));
    }
    lines.push(typeof look.price === "number" ? "Please confirm the order." : "What is the price?");
    return lines.join("\n");
  };

  // returns an error sentence, or "" when the choice is complete
  const problem = () => {
    if (!size) return "Choose a size first, or Custom to send your measurements.";
    if (custom && bad.length) return `Check ${bad.join(" and ").toLowerCase()}: write a number of inches, like 38.`;
    if (custom && filled.length < MEASUREMENTS.length) return "Fill in all six measurements, in inches.";
    return "";
  };

  const onOrder = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const p = problem();
    setError(p);
    if (p) e.preventDefault();
  };

  const onAdd = () => {
    const p = problem();
    setError(p);
    setAdded("");
    if (p) return;
    bag.add({ kind: "look", id: look.id, size, qty, measurements: custom ? { ...m } : undefined });
    setAdded(`${qty === 1 ? "One" : qty} added to your bag.`);
  };

  return (
    <div className="order-box">
      <p className="order-box__price">
        <Price value={look.price} />
      </p>

      <fieldset className="seg seg--wrap">
        <legend id="size-legend">Size. Ready to wear; choose Custom for a fit to your measurements.</legend>
        {look.sizes.map((s) => (
          <span key={s}>
            <input
              type="radio"
              name="size"
              id={`size-${s}`}
              checked={size === s}
              onChange={() => {
                setSize(s);
                setError("");
              }}
            />
            <label htmlFor={`size-${s}`}>{s}</label>
          </span>
        ))}
      </fieldset>

      {custom && (
        <fieldset className="measure">
          <legend>Your measurements, in inches</legend>
          <div className="measure__grid">
            {MEASUREMENTS.map((k) => (
              <label key={k} className="measure__field">
                <span>{k}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={99}
                  step="0.5"
                  id={`m-${k.replace(/\s/g, "-").toLowerCase()}`}
                  value={m[k]}
                  aria-invalid={bad.includes(k) || undefined}
                  onChange={(e) => setM({ ...m, [k]: e.target.value })}
                />
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="qty">
        <span className="qty__label" id="qty-label">
          Quantity
        </span>
        <div className="qty__ctl" role="group" aria-labelledby="qty-label">
          <button type="button" className="icon-btn" aria-label="One less" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12 H18" /></svg>
          </button>
          <output className="qty__val" aria-live="polite">{qty}</output>
          <button type="button" className="icon-btn" aria-label="One more" disabled={qty >= 20} onClick={() => setQty((q) => Math.min(20, q + 1))}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12 H18 M12 6 V18" /></svg>
          </button>
        </div>
      </div>

      <p className="order-box__error" role="alert">
        {error}
      </p>

      <button className="btn order-box__go" type="button" onClick={onAdd}>
        Add to bag
      </button>
      <p className="order-box__added" role="status">
        {added && (
          <>
            {added} <a className="text-link" href="/bag/">Go to your bag</a>
          </>
        )}
      </p>
      <a className="btn btn--quiet" href={waLink(message())} target="_blank" rel="noopener" onClick={onOrder}>
        {typeof look.price === "number" ? "Order this look on WhatsApp" : "Ask the price on WhatsApp"}
      </a>
    </div>
  );
}
