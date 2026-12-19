import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fabricIn, seedCatalog } from "@/lib/data";
import { getPublicCatalog } from "@/lib/catalog";
import Swatch from "@/components/Swatch";
import FabricOrder from "@/components/FabricOrder";
import Price from "@/components/Price";

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return seedCatalog().fabrics.map((f) => ({ id: f.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const f = fabricIn(await getPublicCatalog(), id);
  return f ? { title: `${f.name}, ${f.type} | Adépẹ̀jú Aláṣọ`, description: `${f.name} ${f.type} by the yard. ${f.note} Order on WhatsApp.` } : {};
}

export default async function FabricPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cat = await getPublicCatalog();
  const fabric = fabricIn(cat, id);
  if (!fabric) notFound();
  const others = cat.fabrics.filter((f) => f.id !== fabric.id);

  return (
    <main id="main">
      <section className="product" aria-labelledby="product-head">
        <div className="container product__grid">
          <nav className="crumbs" aria-label="Breadcrumb">
            <a href="/shop/#fabrics-list">Fabrics</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{fabric.name}</span>
          </nav>
          <figure className="product__pic product__pic--cloth">
            <Swatch fabric={fabric} scale={2.6} className="big" />
            {!fabric.image && <figcaption>A drawn sample of the print. A photo of the real cloth replaces it.</figcaption>}
          </figure>
          <div className="product__info">
            <h1 id="product-head">{fabric.name}</h1>
            <p className="product__meta">
              {fabric.type}. {fabric.note}
            </p>
            <FabricOrder fabric={fabric} />
          </div>
        </div>
      </section>

      <section className="more" aria-labelledby="more-head">
        <div className="container">
          <h2 id="more-head">Other cloths</h2>
        </div>
        <ul className="rail" tabIndex={0} aria-label="Other fabrics">
          {others.map((f) => (
            <li key={f.id}>
              <a className="tile" href={`/fabric/${f.id}/`}>
                <span className="tile__pic tile__pic--cloth">
                  <Swatch fabric={f} scale={1.6} className="rail-sw" />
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
      </section>
    </main>
  );
}
