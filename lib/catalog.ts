import "server-only";
import { unstable_cache } from "next/cache";
import { OCCASIONS, STYLES, seedCatalog, type Catalog, type Fabric, type Look } from "./data";
import { readCatalogJson } from "./store";

export const CATALOG_TAG = "catalog";

/** The live catalogue: her saved one, or the starting one until she saves. */
export const getCatalog = unstable_cache(
  async (): Promise<Catalog> => {
    try {
      const raw = await readCatalogJson();
      if (!raw) return seedCatalog();
      const v = validateCatalog(raw);
      return v.ok ? v.catalog : seedCatalog();
    } catch {
      return seedCatalog();
    }
  },
  ["catalog-v1"],
  { tags: [CATALOG_TAG], revalidate: 3600 }
);

/** What visitors see: hidden items left out. */
export async function getPublicCatalog(): Promise<Catalog> {
  const c = await getCatalog();
  return { looks: c.looks.filter((l) => !l.hidden), fabrics: c.fabrics.filter((f) => !f.hidden), updatedAt: c.updatedAt };
}

const ID = /^[a-z0-9][a-z0-9-]{1,59}$/;
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const price = (v: unknown) => (v === undefined || v === null || v === "" ? undefined : Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 50_000_000 ? (v as number) : NaN);
const okImage = (v: unknown) =>
  v === undefined ||
  (typeof v === "string" && (/^\/(looks|uploads)\/[\w/.-]+\.(webp|jpg|png)$/.test(v) || /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/uploads\/[\w/.-]+$/.test(v)));
const STYLE_SET = new Set(STYLES.filter((s) => s !== "All"));
const OCC_SET = new Set(OCCASIONS.filter((o) => o !== "Every occasion"));

/** Checks a catalogue from the admin page field by field before it is saved. */
export function validateCatalog(raw: unknown): { ok: true; catalog: Catalog } | { ok: false; error: string } {
  const r = raw as Partial<Catalog>;
  if (!r || !Array.isArray(r.looks) || !Array.isArray(r.fabrics)) return { ok: false, error: "The catalogue could not be read." };
  if (r.looks.length > 300 || r.fabrics.length > 300) return { ok: false, error: "Too many items." };
  const ids = new Set<string>();
  const looks: Look[] = [];
  for (const l of r.looks as Look[]) {
    const name = text(l.name, 80);
    if (!ID.test(l.id ?? "") || ids.has(l.id)) return { ok: false, error: `A look has a broken id (${name || "no name"}).` };
    ids.add(l.id);
    if (name.length < 2) return { ok: false, error: "Every look needs a name." };
    if (!STYLE_SET.has(l.style)) return { ok: false, error: `Choose a style for ${name}.` };
    const occasions = Array.isArray(l.occasions) ? l.occasions.filter((o) => OCC_SET.has(o)) : [];
    if (!occasions.length) return { ok: false, error: `Choose at least one occasion for ${name}.` };
    const pieces = Array.isArray(l.pieces) ? l.pieces.map((p) => text(p, 120)).filter(Boolean).slice(0, 12) : [];
    if (!pieces.length) return { ok: false, error: `List at least one piece for ${name}.` };
    const sizes = Array.isArray(l.sizes) ? [...new Set(l.sizes.map((x) => text(x, 20)).filter(Boolean))].slice(0, 20) : [];
    if (!sizes.length) return { ok: false, error: `Choose at least one size for ${name}.` };
    const p = price(l.price);
    if (Number.isNaN(p)) return { ok: false, error: `The price for ${name} must be a whole number of naira.` };
    if (!okImage(l.image)) return { ok: false, error: `The photo for ${name} is not one of the shop's uploads.` };
    looks.push({
      id: l.id,
      name,
      style: l.style,
      occasions,
      pieces,
      sizes,
      price: p,
      image: l.image,
      wide: l.wide === true,
      photoBg: l.photoBg === "light" ? "light" : "clear",
      hidden: l.hidden === true,
      figure: l.figure, // the drawn stand-in; only the starting looks carry one
    });
  }
  const fabrics: Fabric[] = [];
  for (const f of r.fabrics as Fabric[]) {
    const name = text(f.name, 60);
    if (!ID.test(f.id ?? "") || ids.has(f.id)) return { ok: false, error: `A fabric has a broken id (${name || "no name"}).` };
    ids.add(f.id);
    if (name.length < 2) return { ok: false, error: "Every fabric needs a name." };
    const p = price(f.pricePerYard);
    if (Number.isNaN(p)) return { ok: false, error: `The price per yard for ${name} must be a whole number of naira.` };
    if (!okImage(f.image)) return { ok: false, error: `The photo for ${name} is not one of the shop's uploads.` };
    if (!f.image && !f.pattern) return { ok: false, error: `Add a photo of ${name}.` };
    fabrics.push({
      id: f.id,
      name,
      type: text(f.type, 60) || "Fabric",
      note: text(f.note, 160),
      pricePerYard: p,
      image: f.image,
      pattern: f.pattern,
      hidden: f.hidden === true,
    });
  }
  return { ok: true, catalog: { looks, fabrics, updatedAt: new Date().toISOString() } };
}
