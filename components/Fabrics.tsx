"use client";

import { useState } from "react";
import { waLink } from "@/lib/data";
import { useCatalog } from "./CatalogProvider";
import Swatch from "./Swatch";
import PatternDef from "./PatternDef";

export default function Fabrics() {
  const { fabrics: FABRICS } = useCatalog();
  const [chosen, setChosen] = useState(0);
  const [yards, setYards] = useState(6);
  const f = FABRICS[Math.min(chosen, FABRICS.length - 1)];
  if (!f) return null;
  const msg = `Hello Adépẹ̀jú, I would like ${yards} yards of ${f.name} (${f.type}). What is the price?`;

  return (
    <section className="fabrics" id="fabrics" aria-labelledby="fabrics-head">
      <div className="container">
        <div className="head-split">
          <h2 id="fabrics-head">Can I buy the fabric?</h2>
          <p className="lead">Yes, by the yard. Pick a strip to see the cloth.</p>
        </div>

        <div className="fabrics__grid">
          <div className="strips" role="radiogroup" aria-label="Fabrics">
            <span className="strips__rail" aria-hidden="true" />
            {FABRICS.map((fb, i) => (
              <button
                key={fb.id}
                type="button"
                role="radio"
                aria-checked={i === chosen}
                className={`strip${i === chosen ? " is-chosen" : ""}`}
                onClick={() => setChosen(i)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                    e.preventDefault();
                    setChosen((chosen + 1) % FABRICS.length);
                  }
                  if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                    e.preventDefault();
                    setChosen((chosen - 1 + FABRICS.length) % FABRICS.length);
                  }
                }}
                tabIndex={i === chosen ? 0 : -1}
              >
                <span className="strip__thread" aria-hidden="true" />
                <span className="strip__body">
                  <span className="strip__no">No. {i + 1}</span>
                  <span className="strip__name">{fb.name}</span>
                </span>
                <svg className="strip__tip" viewBox="0 0 40 90" aria-hidden="true">
                  <defs>
                    {fb.image ? (
                      <pattern id={`tip-${fb.id}`} patternUnits="objectBoundingBox" width="1" height="1">
                        <image href={fb.image} width="40" height="90" preserveAspectRatio="xMidYMid slice" />
                      </pattern>
                    ) : fb.pattern ? (
                      <PatternDef id={`tip-${fb.id}`} p={fb.pattern} scale={0.6} />
                    ) : null}
                  </defs>
                  <path d="M0 0 H40 V70 L20 90 L0 70 Z" fill={`url(#tip-${fb.id})`} />
                </svg>
              </button>
            ))}
          </div>

          <div className="cloth">
            <Swatch fabric={f} scale={2.2} className="cloth__swatch" />
            <div className="cloth__card">
              <h3>{f.name}</h3>
              <p className="cloth__type">{f.type}</p>
              <p>{f.note}</p>
              <div className="yards">
                <span className="yards__label" id="yards-label">Yards</span>
                <div className="yards__ctl" role="group" aria-labelledby="yards-label">
                  <button type="button" className="icon-btn" aria-label="One yard less" onClick={() => setYards((y) => Math.max(1, y - 1))} disabled={yards <= 1}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12 H18" /></svg>
                  </button>
                  <output className="yards__val" aria-live="polite">{yards}</output>
                  <button type="button" className="icon-btn" aria-label="One yard more" onClick={() => setYards((y) => Math.min(60, y + 1))}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12 H18 M12 6 V18" /></svg>
                  </button>
                </div>
              </div>
              <a className="btn" href={waLink(msg)} target="_blank" rel="noopener">
                Order {yards} yards on WhatsApp
              </a>
              <a className="text-link" href={`/fabric/${f.id}/`}>
                See {f.name} on its own page
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
