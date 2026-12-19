"use client";

import { useEffect, useRef, useState } from "react";
import { waLink } from "@/lib/data";

const MEASURES = ["Bust", "Waist", "Hips", "Shoulder", "Sleeve", "Full length"];

const PANELS = [
  { title: "Choose the look or the cloth", line: "A look from the runway, or any fabric by the yard." },
  { title: "Send six measurements", line: "Write them on WhatsApp in inches. A photo of the tape works too." },
  { title: "She cuts and sews to them", line: "Your piece is made for your body, not a size chart." },
];

export default function MadeToSize() {
  const [step, setStep] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step));
        }),
      { rootMargin: "-45% 0px -45% 0px" }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="fit" id="made-to-size" aria-labelledby="fit-head">
      <div className="container fit__grid">
        <div className="fit__pin">
          <div className={`stock fit__card is-step-${step}`} aria-hidden="true">
            <p className="fit__house">Adépẹ̀jú Aláṣọ</p>
            <p className="fit__for">
              {step === 0 ? "Your look or fabric" : step === 1 ? "Your measurements" : "Cut and sewn for you"}
            </p>
            <ul className="fit__lines">
              {MEASURES.map((m, i) => (
                <li key={m} style={{ "--i": i } as React.CSSProperties}>
                  <span>{m}</span>
                  <span className="fit__ink">{step >= 1 ? "in" : ""}</span>
                </li>
              ))}
            </ul>
            <p className="fit__edition">
              <span className="fit__blank" /> made to measure
            </p>
          </div>
        </div>

        <div className="fit__text">
          <h2 id="fit-head">Can she sew it to my size?</h2>
          <ol className="fit__panels">
            {PANELS.map((p, i) => (
              <li
                key={p.title}
                data-step={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                className={step === i ? "is-on" : ""}
              >
                <h3>{p.title}</h3>
                <p>{p.line}</p>
              </li>
            ))}
          </ol>
          <a
            className="btn btn--quiet"
            href={waLink("Hello Adépẹ̀jú, I would like something sewn to my measurements.")}
            target="_blank"
            rel="noopener"
          >
            Send measurements
          </a>
        </div>
      </div>
    </section>
  );
}
