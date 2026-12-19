"use client";

import { useEffect, useRef, useState } from "react";
import { OCCASIONS, STYLES, naira, type Catalog, type Fabric, type Look, type Occasion, type Style } from "@/lib/data";
import Figure from "../Figure";
import Swatch from "../Swatch";

const SIZE_CHOICES = ["6", "8", "10", "12", "14", "16", "18", "20", "Free size", "Custom"];
const STYLE_CHOICES = STYLES.filter((s) => s !== "All") as Style[];
const OCC_CHOICES = OCCASIONS.filter((o) => o !== "Every occasion") as Occasion[];

const slug = (s: string) =>
  `${s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "item"}-${Math.random().toString(36).slice(2, 6)}`;

/** Shrinks a phone photo before upload and notices if it is already cut out. */
async function preparePhoto(file: File, trim: boolean): Promise<{ blob: Blob; clear: boolean }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d")!;
  x.drawImage(bmp, 0, 0, w, h);
  const px = x.getImageData(0, 0, w, h).data;
  let see = 0;
  for (let i = 3; i < px.length; i += 4 * 97) if (px[i] < 250) see++;
  const clear = see / (px.length / (4 * 97)) > 0.05;
  let out = c;
  if (trim && !clear) {
    // trim the empty wall around the person, so every look stands at the same size on the runway
    let top = h, left = w, right = 0, bottom = 0;
    for (let y = 0; y < h; y += 2)
      for (let x2 = 0; x2 < w; x2 += 2) {
        const i = (y * w + x2) * 4;
        if (px[i] < 225 || px[i + 1] < 225 || px[i + 2] < 225) {
          if (y < top) top = y;
          if (y > bottom) bottom = y;
          if (x2 < left) left = x2;
          if (x2 > right) right = x2;
        }
      }
    if (bottom > top && right > left) {
      const pad = Math.round((bottom - top) * 0.02);
      const sx = Math.max(0, left - pad), sy = Math.max(0, top - pad);
      const sw = Math.min(w, right + pad) - sx, sh = Math.min(h, bottom + pad) - sy;
      if (sw * sh < w * h * 0.95) {
        out = document.createElement("canvas");
        out.width = sw;
        out.height = sh;
        out.getContext("2d")!.drawImage(c, sx, sy, sw, sh, 0, 0, sw, sh);
      }
    }
  }
  const blob = await new Promise<Blob>((res, rej) => out.toBlob((b) => (b ? res(b) : rej(new Error("This photo could not be read."))), "image/webp", 0.86));
  return { blob, clear };
}

async function upload(file: File, folder: "looks" | "fabrics") {
  const { blob, clear } = await preparePhoto(file, folder === "looks");
  const fd = new FormData();
  fd.append("file", blob, "photo.webp");
  fd.append("folder", folder);
  const r = await fetch("/api/admin/upload/", { method: "POST", body: fd });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Upload failed.");
  return { url: d.url as string, clear };
}

type Tab = "looks" | "fabrics";
type Draft = { kind: "look"; v: Look; isNew: boolean } | { kind: "fabric"; v: Fabric; isNew: boolean } | null;

export default function AdminApp({ initial }: { initial: Catalog }) {
  const [cat, setCat] = useState<Catalog>(initial);
  const [tab, setTab] = useState<Tab>("looks");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [draft, setDraft] = useState<Draft>(null);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const change = (next: Catalog) => {
    setCat(next);
    setDirty(true);
    setMsg(null);
  };

  const move = (t: Tab, i: number, d: -1 | 1) => {
    const list = [...cat[t]] as (Look | Fabric)[];
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    change({ ...cat, [t]: list });
  };
  const toggle = (t: Tab, i: number) => change({ ...cat, [t]: cat[t].map((x, k) => (k === i ? { ...x, hidden: !x.hidden } : x)) });
  const removeAt = (t: Tab, i: number) => {
    const name = cat[t][i].name;
    if (!window.confirm(`Delete "${name}"? You can still undo by not saving.`)) return;
    change({ ...cat, [t]: cat[t].filter((_, k) => k !== i) });
  };

  const save = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const r = await fetch("/api/admin/catalog/", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cat) });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401) throw new Error("You were logged out. Log in again; your changes on this page are kept until you leave it.");
      if (!r.ok) throw new Error(d.error || "Saving failed.");
      setCat(d.catalog);
      setDirty(false);
      setMsg({ ok: true, text: "Saved. The shop shows the changes now." });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    if (dirty && !window.confirm("You have changes that are not saved. Log out anyway?")) return;
    await fetch("/api/admin/logout/", { method: "POST" });
    window.location.assign("/admin/login/");
  };

  const newLook = (): Look => ({ id: slug("look"), name: "", style: "Bubu", occasions: ["Owambe"], pieces: [], sizes: ["Free size", "Custom"], photoBg: "light" });
  const newFabric = (): Fabric => ({ id: slug("fabric"), name: "", type: "Ankara", note: "" });

  return (
    <div className="admin">
      <div className="admin__head">
        <h1>Shop admin</h1>
        <button className="text-btn" type="button" onClick={logout}>
          Log out
        </button>
      </div>

      <div className="seg admin__tabs" role="tablist" aria-label="What to edit">
        {(["looks", "fabrics"] as Tab[]).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={`admin__tab${tab === t ? " is-on" : ""}`} onClick={() => setTab(t)}>
            {t === "looks" ? `Looks (${cat.looks.length})` : `Fabrics (${cat.fabrics.length})`}
          </button>
        ))}
      </div>

      <button
        className="btn btn--quiet admin__add"
        type="button"
        onClick={() => setDraft(tab === "looks" ? { kind: "look", v: newLook(), isNew: true } : { kind: "fabric", v: newFabric(), isNew: true })}
      >
        {tab === "looks" ? "Add a look" : "Add a fabric"}
      </button>

      <ol className="admin__list">
        {(cat[tab] as (Look | Fabric)[]).map((item, i) => {
          const isLook = tab === "looks";
          const p = isLook ? (item as Look).price : (item as Fabric).pricePerYard;
          return (
            <li key={item.id} className={`admin__row${item.hidden ? " is-hidden" : ""}`}>
              <span className="admin__thumb">{isLook ? <Figure look={item as Look} /> : <Swatch fabric={item as Fabric} scale={0.8} className={`adm-${item.id}`} />}</span>
              <span className="admin__info">
                <span className="admin__name">{item.name || "No name"}</span>
                <span className="admin__meta">
                  {typeof p === "number" ? `${naira(p)}${isLook ? "" : " a yard"}` : "No price yet"}
                  {item.hidden ? ". Hidden from the shop" : ""}
                </span>
              </span>
              <span className="admin__actions">
                <button type="button" className="text-btn" onClick={() => setDraft(isLook ? { kind: "look", v: { ...(item as Look) }, isNew: false } : { kind: "fabric", v: { ...(item as Fabric) }, isNew: false })}>
                  Edit
                </button>
                <button type="button" className="text-btn" onClick={() => toggle(tab, i)}>
                  {item.hidden ? "Show" : "Hide"}
                </button>
                <button type="button" className="text-btn" aria-label={`Move ${item.name} up`} disabled={i === 0} onClick={() => move(tab, i, -1)}>
                  Up
                </button>
                <button type="button" className="text-btn" aria-label={`Move ${item.name} down`} disabled={i === cat[tab].length - 1} onClick={() => move(tab, i, 1)}>
                  Down
                </button>
                <button type="button" className="text-btn admin__del" onClick={() => removeAt(tab, i)}>
                  Delete
                </button>
              </span>
            </li>
          );
        })}
      </ol>

      <div className={`admin__bar${dirty ? " is-dirty" : ""}`} role="region" aria-label="Save">
        <p className={`admin__msg${msg && !msg.ok ? " is-error" : ""}`} role="status">
          {msg ? msg.text : dirty ? "You have changes that are not saved yet." : "Everything is saved."}
        </p>
        <button className="btn" type="button" onClick={save} disabled={!dirty || saving} aria-busy={saving}>
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>

      {draft && (
        <Editor
          draft={draft}
          onCancel={() => setDraft(null)}
          onDone={(d) => {
            if (d.kind === "look") {
              const list = d.isNew ? [d.v, ...cat.looks] : cat.looks.map((l) => (l.id === d.v.id ? d.v : l));
              change({ ...cat, looks: list });
            } else {
              const list = d.isNew ? [d.v, ...cat.fabrics] : cat.fabrics.map((f) => (f.id === d.v.id ? d.v : f));
              change({ ...cat, fabrics: list });
            }
            setDraft(null);
          }}
        />
      )}
    </div>
  );
}

function Editor({ draft, onCancel, onDone }: { draft: NonNullable<Draft>; onCancel: () => void; onDone: (d: NonNullable<Draft>) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [d, setD] = useState(draft);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [priceText, setPriceText] = useState(() => {
    const p = draft.kind === "look" ? draft.v.price : draft.v.pricePerYard;
    return typeof p === "number" ? String(p) : "";
  });

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const set = (patch: Partial<Look> & Partial<Fabric>) => setD((x) => ({ ...x, v: { ...x.v, ...patch } }) as NonNullable<Draft>);

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setErr("Choose a photo file.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const r = await upload(f, d.kind === "look" ? "looks" : "fabrics");
      set(d.kind === "look" ? { image: r.url, photoBg: r.clear ? "clear" : "light" } : { image: r.url });
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const finish = () => {
    const v = d.v;
    if (v.name.trim().length < 2) return setErr("Write a name.");
    const digits = priceText.replace(/[^\d]/g, "");
    const price = digits ? Number(digits) : undefined;
    if (d.kind === "look") {
      const l = d.v;
      if (!l.image && !l.figure) return setErr("Add a photo of the look.");
      if (!l.occasions.length) return setErr("Tick at least one occasion.");
      if (!l.pieces.filter(Boolean).length) return setErr("List at least one piece.");
      if (!l.sizes.length) return setErr("Tick at least one size.");
      onDone({ ...d, v: { ...l, name: l.name.trim(), pieces: l.pieces.map((p) => p.trim()).filter(Boolean), price } });
    } else {
      const f = d.v;
      if (!f.image && !f.pattern) return setErr("Add a photo of the fabric.");
      onDone({ ...d, v: { ...f, name: f.name.trim(), pricePerYard: price } });
    }
  };

  const look = d.kind === "look" ? d.v : null;
  const fabric = d.kind === "fabric" ? d.v : null;

  return (
    <dialog ref={ref} className="editor" aria-labelledby="editor-head" onClose={onCancel}>
      <form
        className="editor__form"
        onSubmit={(e) => {
          e.preventDefault();
          finish();
        }}
      >
        <h2 id="editor-head">{d.isNew ? (look ? "New look" : "New fabric") : `Edit ${d.v.name}`}</h2>

        <div className="editor__photo">
          <span className="editor__pic">
            {look && (look.image || look.figure) ? <Figure look={look} /> : fabric && (fabric.image || fabric.pattern) ? <Swatch fabric={fabric} scale={1} className="ed" /> : <span className="fig-empty">No photo yet</span>}
          </span>
          <label className="btn btn--quiet editor__file">
            {busy ? "Uploading…" : look?.image || fabric?.image ? "Change photo" : "Add photo"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="visually-hidden" disabled={busy} onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          <p className="editor__hint">
            {look ? "Best on a plain white or light wall, full body, phone held upright." : "A flat, well-lit photo of the cloth, filling the frame."}
          </p>
        </div>

        <label className="form-field">
          <span>Name</span>
          <input id="ed-name" value={d.v.name} maxLength={80} onChange={(e) => set({ name: e.target.value })} />
        </label>

        {look && (
          <>
            <label className="form-field">
              <span>Style</span>
              <select id="ed-style" value={look.style} onChange={(e) => set({ style: e.target.value as Style })}>
                {STYLE_CHOICES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <fieldset className="editor__checks">
              <legend>Occasions</legend>
              {OCC_CHOICES.map((o) => (
                <label key={o} className="check">
                  <input
                    type="checkbox"
                    checked={look.occasions.includes(o)}
                    onChange={(e) => set({ occasions: e.target.checked ? [...look.occasions, o] : look.occasions.filter((x) => x !== o) })}
                  />
                  <span>{o}</span>
                </label>
              ))}
            </fieldset>
            <label className="form-field">
              <span>Pieces, one per line</span>
              <textarea id="ed-pieces" rows={3} value={look.pieces.join("\n")} onChange={(e) => set({ pieces: e.target.value.split("\n") })} />
            </label>
            <fieldset className="editor__checks">
              <legend>Sizes</legend>
              {SIZE_CHOICES.map((s) => (
                <label key={s} className="check">
                  <input type="checkbox" checked={look.sizes.includes(s)} onChange={(e) => set({ sizes: e.target.checked ? SIZE_CHOICES.filter((x) => x === s || look.sizes.includes(x)) : look.sizes.filter((x) => x !== s) })} />
                  <span>{s}</span>
                </label>
              ))}
            </fieldset>
            <label className="check">
              <input type="checkbox" checked={look.wide === true} onChange={(e) => set({ wide: e.target.checked })} />
              <span>Group photo (several pieces side by side)</span>
            </label>
          </>
        )}

        {fabric && (
          <>
            <label className="form-field">
              <span>Type, like Ankara, Àdìrẹ, Lace or Aṣọ-òkè</span>
              <input id="ed-type" value={fabric.type} maxLength={60} onChange={(e) => set({ type: e.target.value })} />
            </label>
            <label className="form-field">
              <span>One line about it (optional)</span>
              <input id="ed-note" value={fabric.note} maxLength={160} onChange={(e) => set({ note: e.target.value })} />
            </label>
          </>
        )}

        <label className="form-field">
          <span>{look ? "Price in naira (leave empty for Price on WhatsApp)" : "Price per yard in naira (leave empty for Price on WhatsApp)"}</span>
          <input id="ed-price" inputMode="numeric" value={priceText} onChange={(e) => setPriceText(e.target.value)} placeholder="65000" />
        </label>

        <p className="checkout__error" role="alert">
          {err}
        </p>
        <div className="editor__actions">
          <button className="btn" type="submit" disabled={busy}>
            {d.isNew ? "Add to the list" : "Keep these changes"}
          </button>
          <button className="btn btn--quiet" type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
        <p className="editor__hint">Nothing reaches the shop until you press Save changes.</p>
      </form>
    </dialog>
  );
}
