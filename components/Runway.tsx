"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { OCCASIONS, STYLES, waLink, type Look } from "@/lib/data";
import { useCatalog } from "./CatalogProvider";
import Figure from "./Figure";
import PiecesDialog from "./PiecesDialog";
import Air from "./Air";

type Slot = { x: number; y: number; s: number; o: number; b: number; z: number };

/** Where each place in the line stands, as a share of the stage. */
function slotFor(off: number, n: number, w: number, h: number, narrow: boolean): Slot {
  const floor = h * (narrow ? 0.985 : 0.985);
  if (off === 0) {
    return { x: w * (narrow ? 0.34 : 0.27), y: floor, s: 1, o: 1, b: 0, z: 50 };
  }
  if (n > 2 && off === n - 1) {
    // the look that just walked off, out to the left
    return { x: -w * 0.18, y: floor, s: 1, o: 0, b: 0, z: 49 };
  }
  const scales = narrow ? [0.6, 0.47, 0.38, 0.32, 0.27] : [0.64, 0.53, 0.45, 0.39, 0.34];
  const start = narrow ? 0.7 : 0.54;
  const step = narrow ? 0.13 : 0.095;
  const k = off - 1;
  if (k < scales.length) {
    return {
      x: w * (start + step * k),
      y: floor - h * 0.012 * k,
      s: scales[k],
      o: [1, 0.96, 0.88, 0.74, 0.56][k],
      b: [0, 0.4, 0.9, 1.4, 2][k],
      z: 40 - k,
    };
  }
  return { x: w * 1.08, y: floor - h * 0.06, s: 0.3, o: 0, b: 2, z: 1 };
}

export default function Runway() {
  const { looks: LOOKS } = useCatalog();
  const [style, setStyle] = useState<(typeof STYLES)[number]>("All");
  const [occasion, setOccasion] = useState<(typeof OCCASIONS)[number]>("Every occasion");
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState(false); // hover or focus inside the stage
  const [walking, setWalking] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [open, setOpen] = useState<Look | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const walkTimer = useRef<number | undefined>(undefined);

  const list = useMemo(
    () =>
      LOOKS.filter(
        (l) =>
          (style === "All" || l.style === style) &&
          (occasion === "Every occasion" || l.occasions.includes(occasion as never))
      ),
    [LOOKS, style, occasion]
  );
  const n = list.length;
  const lead = n ? list[((index % n) + n) % n] : undefined;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const go = useCallback(
    (d: number) => {
      if (n < 2) return;
      setIndex((i) => (i + d + n) % n);
      setWalking(true);
      window.clearTimeout(walkTimer.current);
      walkTimer.current = window.setTimeout(() => setWalking(false), 1100);
    },
    [n]
  );

  // the show runs on its own only when asked, and holds while a hand is on it
  useEffect(() => {
    if (!playing || held || open || n < 2) return;
    const t = window.setInterval(() => go(1), 3600);
    return () => window.clearInterval(t);
  }, [playing, held, open, n, go]);

  useEffect(() => setIndex(0), [style, occasion]);

  // swipe on phones
  const start = useRef<{ x: number; y: number } | null>(null);
  const onDown = (e: React.PointerEvent) => (start.current = { x: e.clientX, y: e.clientY });
  const onUp = (e: React.PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1);
  };

  const narrow = size.w > 0 && size.w < 640;
  const figH = size.h * (narrow ? 0.9 : 0.94);
  const figW = figH * 0.46;
  const pos = n ? ((index % n) + n) % n : 0;

  return (
    <section className="runway" id="runway" aria-labelledby="runway-head">
      <Air />
      <div className="container runway__grid">
        <div className="runway__intro">
          <h1 id="runway-head">Walk the runway, then wear it.</h1>
          <p className="lead">Ready-to-wear bubus, gowns, dresses and sets for every occasion.</p>
        </div>

        <figure className="runway__show">
        <div
          className={`runway__stage${walking ? " is-walking" : ""}${size.w ? " is-ready" : ""}`}
          ref={stageRef}
          onPointerDown={onDown}
          onPointerUp={onUp}
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
          tabIndex={0}
          role="group"
          aria-roledescription="runway"
          aria-label="Looks on the runway. Use the arrow keys to bring the next look forward."
        >
          {LOOKS.map((look, i) => {
            const fi = list.indexOf(look);
            const off = fi < 0 ? -1 : (fi - pos + n) % n;
            const sl =
              off < 0
                ? { x: size.w * 0.5, y: size.h, s: 0.5, o: 0, b: 2, z: 0 }
                : slotFor(off, n, size.w, size.h, narrow);
            const isLead = off === 0;
            const w = look.wide ? figH * 0.86 : figW;
            return (
              <div
                key={look.id}
                className={`fig${isLead ? " is-lead" : ""}${look.image ? " has-photo" : ""}${look.photoBg === "light" ? " is-light" : ""}`}
                aria-hidden={!isLead}
                style={
                  !size.w
                    ? ({ "--i": i } as React.CSSProperties)
                    : ({
                    width: `${w}px`,
                    height: `${figH}px`,
                    zIndex: sl.z,
                    opacity: sl.o,
                    filter: sl.b ? `blur(${sl.b}px)` : "none",
                    transform: `translate(${sl.x - w / 2}px, ${sl.y - figH}px) scale(${sl.s})`,
                    "--i": i,
                  } as React.CSSProperties)
                }
              >
                <span className="fig__sway">
                  <Figure look={look} eager={isLead} />
                </span>
              </div>
            );
          })}
        </div>

        <figcaption className="runway__look" aria-live="polite">
          {lead ? (
            <div key={lead.id} className="look-card">
              <p className="look-card__name">
                <span className="look-card__no">No. {LOOKS.indexOf(lead) + 1}</span>
                {lead.name}
                <span className="look-card__meta">
                  {lead.style}, for {lead.occasions.join(" and ").toLowerCase()}
                </span>
              </p>
              <button className="btn" type="button" onClick={() => setOpen(lead)}>
                {lead.pieces.length === 1 ? "See the piece" : `See the ${lead.pieces.length} pieces`}
              </button>
            </div>
          ) : (
            <div className="look-card">
              <p className="look-card__name">No look matches both choices.</p>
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
        </figcaption>
        </figure>

        <div className="runway__bar">
          <div className="runway__filters">
            <fieldset className="seg">
              <legend className="visually-hidden">Style</legend>
              {STYLES.map((s) => (
                <span key={s}>
                  <input type="radio" name="style" id={`st-${s}`} checked={style === s} onChange={() => setStyle(s)} />
                  <label htmlFor={`st-${s}`}>{s === "All" ? "All styles" : s}</label>
                </span>
              ))}
            </fieldset>
            <fieldset className="seg">
              <legend className="visually-hidden">Occasion</legend>
              {OCCASIONS.map((o) => (
                <span key={o}>
                  <input type="radio" name="occasion" id={`oc-${o}`} checked={occasion === o} onChange={() => setOccasion(o)} />
                  <label htmlFor={`oc-${o}`}>{o}</label>
                </span>
              ))}
            </fieldset>
          </div>
          <div className="runway__controls">
            <p className="runway__count" role="status">
              {n ? `Look ${pos + 1} of ${n}` : "No looks"}
            </p>
            <button className="icon-btn" type="button" onClick={() => go(-1)} disabled={n < 2} aria-label="Previous look">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" /></svg>
            </button>
            <button
              className="icon-btn"
              type="button"
              onClick={() => setPlaying((p) => !p)}
              disabled={n < 2}
              aria-pressed={playing}
              aria-label={playing ? "Pause the show" : "Play the show"}
            >
              {playing ? (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6 V18 M15 6 V18" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6 L18 12 L9 18 Z" /></svg>
              )}
            </button>
            <button className="icon-btn" type="button" onClick={() => go(1)} disabled={n < 2} aria-label="Next look">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 L16 12 L9 19" /></svg>
            </button>
          </div>
        </div>
      </div>

      <PiecesDialog look={open} onClose={() => setOpen(null)} waLink={waLink} />
    </section>
  );
}
