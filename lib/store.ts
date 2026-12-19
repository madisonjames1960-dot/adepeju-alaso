import "server-only";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

// Where the catalogue and her photos live.
// On Vercel: Blob storage (BLOB_READ_WRITE_TOKEN is added when the store is connected).
// On a dev machine without a token: files under .data/ and public/uploads/, so everything can be tested.

const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const KEEP_VERSIONS = 10;
const LOCAL_DIR = path.join(process.cwd(), ".data");

export async function readCatalogJson(): Promise<unknown | null> {
  if (useBlob()) {
    const { list } = await import("@vercel/blob");
    const { blobs } = await list({ prefix: "catalog/", limit: 100 });
    if (!blobs.length) return null;
    const newest = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt))[0];
    const r = await fetch(`${newest.url}?v=${+new Date(newest.uploadedAt)}`, { cache: "no-store" });
    return r.ok ? r.json() : null;
  }
  try {
    return JSON.parse(await fs.readFile(path.join(LOCAL_DIR, "catalog.json"), "utf8"));
  } catch {
    return null;
  }
}

/** Saves a new version and keeps the last ten, so a bad save can be rolled back. */
export async function writeCatalogJson(data: unknown) {
  const body = JSON.stringify(data);
  if (useBlob()) {
    const { put, list, del } = await import("@vercel/blob");
    await put(`catalog/${Date.now()}.json`, body, { access: "public", contentType: "application/json", addRandomSuffix: false });
    const { blobs } = await list({ prefix: "catalog/", limit: 100 });
    const old = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt)).slice(KEEP_VERSIONS);
    if (old.length) await del(old.map((b) => b.url));
    return;
  }
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.writeFile(path.join(LOCAL_DIR, "catalog.json"), body);
}

const TYPES: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };

/** Checks the first bytes, so a renamed file of another kind is refused. */
export function sniffImage(buf: Uint8Array): string | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 && buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50)
    return "image/webp";
  return null;
}

export async function saveImage(buf: Uint8Array, folder: "looks" | "fabrics"): Promise<string> {
  const type = sniffImage(buf);
  if (!type) throw new Error("Only JPEG, PNG or WebP photos can be uploaded.");
  const name = `${folder}/${randomUUID()}.${TYPES[type]}`;
  if (useBlob()) {
    const { put } = await import("@vercel/blob");
    const r = await put(`uploads/${name}`, Buffer.from(buf), { access: "public", contentType: type, addRandomSuffix: false });
    return r.url;
  }
  const dir = path.join(LOCAL_DIR, "uploads", folder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(LOCAL_DIR, "uploads", name), buf);
  return `/uploads/${name}`;
}

/** Local testing only: reads a saved photo back. */
export async function readLocalUpload(parts: string[]) {
  if (useBlob()) return null;
  const rel = parts.join("/");
  if (!/^(looks|fabrics)\/[\w-]+\.(webp|jpg|png)$/.test(rel)) return null;
  try {
    return await fs.readFile(path.join(LOCAL_DIR, "uploads", rel));
  } catch {
    return null;
  }
}
