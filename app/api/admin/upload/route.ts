import { NextResponse } from "next/server";
import { isAdmin, sameOrigin } from "@/lib/auth";
import { saveImage } from "@/lib/store";

const MAX = 4 * 1024 * 1024; // the browser shrinks photos first; this is a hard stop

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const folder = form?.get("folder") === "fabrics" ? "fabrics" : "looks";
  if (!(file instanceof Blob)) return NextResponse.json({ error: "No photo was sent." }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: "That photo is too large. Use one under 4 MB." }, { status: 413 });
  try {
    const url = await saveImage(new Uint8Array(await file.arrayBuffer()), folder);
    return NextResponse.json({ url });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "Upload failed." }, { status: 400 });
  }
}
