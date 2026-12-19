import { readLocalUpload } from "@/lib/store";

// Serves photos saved on a test machine. On Vercel, photos come from Blob storage instead.
export async function GET(_req: Request, { params }: { params: Promise<{ p: string[] }> }) {
  const parts = (await params).p;
  const buf = await readLocalUpload(parts);
  if (!buf) return new Response("Not found", { status: 404 });
  const ext = parts[parts.length - 1].split(".").pop();
  const type = ext === "png" ? "image/png" : ext === "jpg" ? "image/jpeg" : "image/webp";
  return new Response(new Uint8Array(buf), { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" } });
}
