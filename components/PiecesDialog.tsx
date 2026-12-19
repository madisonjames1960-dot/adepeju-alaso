"use client";

import { useEffect, useRef, useState } from "react";
import type { Look } from "@/lib/data";
import Figure from "./Figure";

export default function PiecesDialog({
  look,
  onClose,
  waLink,
}: {
  look: Look | null;
  onClose: () => void;
  waLink: (m: string) => string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [size, setSize] = useState("");

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (look && !d.open) {
      setSize("");
      d.showModal();
    }
    if (!look && d.open) d.close();
  }, [look]);

  const msg = look
    ? `Hello Adépẹ̀jú, I would like the "${look.name}" look (${look.pieces.join(", ")})${
        size ? `, size ${size}` : ""
      }. What is the price?`
    : "";

  return (
    <dialog
      ref={ref}
      className="pieces"
      aria-labelledby="pieces-head"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {look && (
        <div className="pieces__inner">
          <div className="pieces__pic">
            <Figure look={look} />
          </div>
          <div className="pieces__body">
            <h2 id="pieces-head">{look.name}</h2>
            <ul className="pieces__list">
              {look.pieces.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <fieldset className="seg seg--wrap">
              <legend>Size</legend>
              {look.sizes.map((s) => (
                <span key={s}>
                  <input type="radio" name="size" id={`sz-${s}`} checked={size === s} onChange={() => setSize(s)} />
                  <label htmlFor={`sz-${s}`}>{s}</label>
                </span>
              ))}
            </fieldset>
            <p className="pieces__note">
              {size === "Custom"
                ? "Send your measurements in the chat and she cuts it to fit you."
                : "Ready to wear in the sizes shown. Prices come in the WhatsApp chat."}
            </p>
            <div className="pieces__actions">
              <a className="btn" href={waLink(msg)} target="_blank" rel="noopener">
                Ask the price on WhatsApp
              </a>
              <a className="btn btn--quiet" href={`/look/${look.id}/`}>
                Open the full page
              </a>
            </div>
            <div className="pieces__close">
              <button className="text-btn" type="button" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
