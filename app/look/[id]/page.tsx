import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lookIn, seedCatalog } from "@/lib/data";
import { getPublicCatalog } from "@/lib/catalog";
import Figure from "@/components/Figure";
import LookOrder from "@/components/LookOrder";
import Price from "@/components/Price";

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return seedCatalog().looks.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const l = lookIn(await getPublicCatalog(), id);
  return l
    ? { title: `${l.name} | Adépẹ̀jú Aláṣọ`, description: `${l.name}: ${l.pieces.join(", ")}. Ready to wear from Adépẹ̀jú Aláṣọ. Order on WhatsApp.` }
    : {};
}

export default async function LookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cat = await getPublicCatalog();
  const LOOKS = cat.looks;
  const lookNumber = (l: (typeof LOOKS)[number]) => LOOKS.indexOf(l) + 1;
  const look = lookIn(cat, id);
  if (!look) notFound();
  const i = LOOKS.indexOf(look);
  const prev = LOOKS[(i - 1 + LOOKS.length) % LOOKS.length];
  const next = LOOKS[(i + 1) % LOOKS.length];
  const more = LOOKS.filter((l) => l.id !== look.id).slice(0, 6);

  return (
    <main id="main">
      <section className="product" aria-labelledby="product-head">
        <div className="container product__grid">
          <nav className="crumbs" aria-label="Breadcrumb">
            <a href="/shop/">Shop</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{look.name}</span>
          </nav>
          <figure className="product__pic">
            <Figure look={look} eager />
            {!look.image && <figcaption>Shown on a dress form until the photo arrives.</figcaption>}
          </figure>
          <div className="product__info">
            <h1 id="product-head">{look.name}</h1>
            <p className="product__meta">
              Look {lookNumber(look)} of {LOOKS.length}. {look.style}, for {look.occasions.join(" and ").toLowerCase()}.
            </p>
            <ul className="product__pieces">
              {look.pieces.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <LookOrder look={look} />
          </div>
          <nav className="product__step" aria-label="Other looks">
            <a href={`/look/${prev.id}/`}>Previous: {prev.name}</a>
            <a href={`/look/${next.id}/`}>Next: {next.name}</a>
          </nav>
        </div>
      </section>

      <section className="more" aria-labelledby="more-head">
        <div className="container">
          <h2 id="more-head">More from the runway</h2>
        </div>
        <ul className="rail" tabIndex={0} aria-label="More looks">
          {more.map((l) => (
            <li key={l.id}>
              <a className="tile" href={`/look/${l.id}/`}>
                <span className="tile__pic">
                  <Figure look={l} />
                </span>
                <span className="tile__text">
                  <span className="tile__no">No. {lookNumber(l)}</span>
                  <span className="tile__name">{l.name}</span>
                  <Price value={l.price} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
