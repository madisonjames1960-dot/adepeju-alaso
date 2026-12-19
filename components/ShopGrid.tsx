"use client";

import { useMemo, useState } from "react";
import { OCCASIONS, STYLES } from "@/lib/data";
import { useCatalog } from "./CatalogProvider";
import Figure from "./Figure";
import Swatch from "./Swatch";
import Price from "./Price";

export default function ShopGrid() {
  const { looks: LOOKS, fabrics: FABRICS } = useCatalog();
  const lookNumber = (l: (typeof LOOKS)[number]) => LOOKS.indexOf(l) + 1;
  const [style, setStyle] = useState<(typeof STYLES)[number]>("All");
  const [occasion, setOccasion] = useState<(typeof OCCASIONS)[number]>("Every occasion");

  const looks = useMemo(
    () =>
      LOOKS.filter(
        (l) =>
          (style === "All" || l.style === style) &&
          (occasion === "Every occasion" || l.occasions.includes(occasion as never))
      ),
    [LOOKS, style, occasion]
  );

  return (
    <>
      <section className="shop-sec" aria-labelledby="looks-head">
        <div className="container">
          <div className="shop-head">
            <h2 id="looks-head">Looks</h2>
            <div className="shop-filters">
              <fieldset className="seg seg--wrap">
                <legend className="visually-hidden">Style</legend>
                {STYLES.map((s) => (
                  <span key={s}>
                    <input type="radio" name="shop-style" id={`ss-${s}`} checked={style === s} onChange={() => setStyle(s)} />
                    <label htmlFor={`ss-${s}`}>{s === "All" ? "All styles" : s}</label>
                  </span>
                ))}
              </fieldset>
              <fieldset className="seg seg--wrap">
                <legend className="visually-hidden">Occasion</legend>
                {OCCASIONS.map((o) => (
                  <span key={o}>
                    <input type="radio" name="shop-occ" id={`so-${o}`} checked={occasion === o} onChange={() => setOccasion(o)} />
                    <label htmlFor={`so-${o}`}>{o}</label>
                  </span>
                ))}
              </fieldset>
            </div>
          </div>
          <p className="shop-count" role="status">
            {looks.length === 1 ? "1 look" : `${looks.length} looks`}
          </p>
          {looks.length ? (
            <ul className="tiles">
              {looks.map((l) => (
                <li key={l.id}>
                  <a className="tile" href={`/look/${l.id}/`}>
                    <span className="tile__pic">
                      <Figure look={l} />
                    </span>
                    <span className="tile__text">
                      <span className="tile__no">No. {lookNumber(l)}</span>
                      <span className="tile__name">{l.name}</span>
                      <span className="tile__meta">
                        {l.style}, for {l.occasions.join(" and ").toLowerCase()}
                      </span>
                      <Price value={l.price} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty">
              <p>No look matches both choices yet.</p>
              <button
                className="btn btn--quiet"
                type="button"
                onClick={() => {
                  setStyle("All");
                  setOccasion("Every occasion");
                }}
              >
                Show every look
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="shop-sec shop-sec--fabrics" id="fabrics-list" aria-labelledby="fab-head">
        <div className="container">
          <div className="shop-head">
            <h2 id="fab-head">Fabric by the yard</h2>
            <p className="lead">Pick a cloth, then the yards. She can sew it for you too.</p>
          </div>
          <ul className="tiles tiles--fabric">
            {FABRICS.map((f) => (
              <li key={f.id}>
                <a className="tile" href={`/fabric/${f.id}/`}>
                  <span className="tile__pic tile__pic--cloth">
                    <Swatch fabric={f} scale={1.6} className="tile-sw" />
                  </span>
                  <span className="tile__text">
                    <span className="tile__name">{f.name}</span>
                    <span className="tile__meta">{f.type}</span>
                    <Price value={f.pricePerYard} unit="a yard" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
