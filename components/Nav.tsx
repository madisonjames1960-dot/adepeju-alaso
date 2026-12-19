"use client";

import { useState } from "react";
import { waLink } from "@/lib/data";
import { Wordmark } from "./Logo";
import { useBag } from "./BagProvider";

const LINKS = [
  { href: "/#runway", label: "Runway" },
  { href: "/shop/", label: "Shop" },
  { href: "/shop/#fabrics-list", label: "Fabrics" },
  { href: "/#made-to-size", label: "Made to size" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const { count, ready } = useBag();
  return (
    <header className="nav">
      <div className="container nav__bar">
        <nav className="nav__links" aria-label="Sections">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <a className="nav__brand" href="/" aria-label="Adépẹ̀jú Aláṣọ home">
          <Wordmark />
        </a>
        <div className="nav__end">
          <a className="nav__bag" href="/bag/" aria-label={ready && count ? `Bag, ${count} ${count === 1 ? "item" : "items"}` : "Bag"}>
            Bag
            {ready && count > 0 && <span className="nav__count">{count}</span>}
          </a>
          <a className="btn btn--quiet nav__wa" href={waLink("Hello Adépẹ̀jú, I would like to order.")} target="_blank" rel="noopener">
            Order on WhatsApp
          </a>
          <button
            className="nav__menu"
            type="button"
            aria-expanded={open}
            aria-controls="nav-sheet"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      <div className="nav__sheet" id="nav-sheet" hidden={!open}>
        <div className="container">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <a href={waLink("Hello Adépẹ̀jú, I would like to order.")} target="_blank" rel="noopener">
            Order on WhatsApp
          </a>
        </div>
      </div>
    </header>
  );
}
