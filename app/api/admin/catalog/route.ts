import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin, sameOrigin } from "@/lib/auth";
import { CATALOG_TAG, getCatalog, validateCatalog } from "@/lib/catalog";
import { writeCatalogJson } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  return NextResponse.json(await getCatalog());
}

export async function PUT(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  const raw = await req.json().catch(() => null);
  const v = validateCatalog(raw);
  if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 });
  try {
    await writeCatalogJson(v.catalog);
  } catch {
    return NextResponse.json({ error: "Saving failed. Nothing was changed. Try again in a minute." }, { status: 502 });
  }
  revalidateTag(CATALOG_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, catalog: v.catalog });
}
