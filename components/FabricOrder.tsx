"use client";

import { useState } from "react";
import { naira, waLink, type Fabric } from "@/lib/data";
import Price from "./Price";
import { useBag } from "./BagProvider";

export default function FabricOrder({ fabric }: { fabric: Fabric }) {
  const [yards, setYards] = useState(6);
  const [sew, setSew] = useState(false);
  const [added, setAdded] = useState("");
  const bag = useBag();
  const total = typeof fabric.pricePerYard === "number" ? fabric.pricePerYard * yards : undefined;
  const msg = [
    `Hello Adépẹ̀jú, I would like ${yards} yards of ${fabric.name} (${fabric.type}).`,
    sew ? "I would also like it sewn. I will send my style and measurements." : "",
    total !== undefined ? `That is ${naira(total)} for the cloth. Please confirm.` : "What is the price?",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="order-box">
      <p className="order-box__price">
        <Price value={fabric.pricePerYard} unit="a yard" />
      </p>
      <div className="qty">
        <span className="qty__label" id="yd-label">
          Yards
        </span>
        <div className="qty__ctl" role="group" aria-labelledby="yd-label">
          <button type="button" className="icon-btn" aria-label="One yard less" disabled={yards <= 1} onClick={() => {
            setYards((y) => Math.max(1, y - 1));
            setAdded("");
          }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12 H18" /></svg>
          </button>
          <output className="qty__val" aria-live="polite">{yards}</output>
          <button type="button" className="icon-btn" aria-label="One yard more" disabled={yards >= 60} onClick={() => {
            setYards((y) => Math.min(60, y + 1));
            setAdded("");
          }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12 H18 M12 6 V18" /></svg>
          </button>
        </div>
        {total !== undefined && <p className="qty__total">{naira(total)} for the cloth</p>}
      </div>
      <label className="check">
        <input type="checkbox" checked={sew} onChange={(e) => {
            setSew(e.target.checked);
            setAdded("");
          }} />
        <span>Have Adépẹ̀jú sew it for me</span>
      </label>
      <button
        className="btn order-box__go"
        type="button"
        onClick={() => {
          bag.add({ kind: "fabric", id: fabric.id, yards, sew });
          setAdded(`${yards} yards added to your bag.`);
        }}
      >
        Add {yards} yards to bag
      </button>
      <p className="order-box__added" role="status">
        {added && (
          <>
            {added} <a className="text-link" href="/bag/">Go to your bag</a>
          </>
        )}
      </p>
      <a className="btn btn--quiet" href={waLink(msg)} target="_blank" rel="noopener">
        Order on WhatsApp instead
      </a>
    </div>
  );
}
