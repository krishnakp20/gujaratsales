"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminApi } from "@/lib/adminApi";
import { Loading, Empty } from "@/components/admin/AdminUI";
import PhotoUpload from "@/components/admin/PhotoUpload";

const EMPTY = {
  name: "", slug: "", category_id: "", short_description: "", description: "",
  meta_title: "", meta_description: "", hsn_code: "", gst_rate: 18,
  is_active: true, is_featured: false, sort_order: 0, variants: [], images: [],
};
const NEW_VARIANT = { sku: "", size: "", colour: "", mrp: "", price: "", stock: 0, weight_grams: "", is_active: true };

export default function ProductForm({ id }) {
  const router = useRouter();
  const [f, setF] = useState(id ? null : { ...EMPTY, variants: [{ ...NEW_VARIANT }] });
  const [cats, setCats] = useState([]);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { adminApi("/categories").then(setCats).catch(() => {}); }, []);
  useEffect(() => {
    if (!id) return;
    adminApi(`/products/${id}`).then((p) => setF({
      ...EMPTY, ...p,
      category_id: p.category_id ?? "",
      variants: p.variants.map((v) => ({ ...v, weight_grams: v.weight_grams ?? "" })),
    })).catch((e) => setErr(e.message));
  }, [id]);

  if (!f) return err ? <div className="adm-err">{err}</div> : <Loading rows={6} />;

  const set = (k, v) => setF({ ...f, [k]: v });
  const setVar = (i, k, v) => set("variants", f.variants.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const setImg = (i, k, v) => set("images", f.images.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const off = (v) => (Number(v.mrp) > 0 && Number(v.price) > 0 && Number(v.price) <= Number(v.mrp)
    ? Math.round((1 - v.price / v.mrp) * 100) + "%" : "");

  async function save(e) {
    e.preventDefault();
    setErr(""); setMsg(""); setBusy(true);
    const body = {
      ...f,
      category_id: f.category_id ? Number(f.category_id) : null,
      gst_rate: Number(f.gst_rate || 0),
      sort_order: Number(f.sort_order || 0),
      variants: f.variants.map((v) => ({
        ...v, mrp: Number(v.mrp || 0), price: Number(v.price || 0), stock: Number(v.stock || 0),
        weight_grams: v.weight_grams === "" ? null : Number(v.weight_grams),
      })),
      images: f.images.filter((im) => im.url.trim()),
    };
    try {
      const p = await adminApi(id ? `/products/${id}` : "/products", { method: id ? "PUT" : "POST", body });
      if (!id) { router.replace(`/admin/products/${p.id}`); return; }
      setF({ ...EMPTY, ...p, category_id: p.category_id ?? "", variants: p.variants.map((v) => ({ ...v, weight_grams: v.weight_grams ?? "" })) });
      setMsg("Saved");
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete "${f.name}"? This cannot be undone. Past orders keep their copy of the product.`)) return;
    try {
      await adminApi(`/products/${id}`, { method: "DELETE" });
      router.replace("/admin/products");
    } catch (ex) { setErr(ex.message); }
  }

  return (
    <form onSubmit={save}>
      <div className="page-head">
        <h1><Link href="/admin/products" className="back">Products</Link> / {id ? f.name || "Product" : "New product"}</h1>
        <div className="head-btns">
          {id && f.is_active && <a href={`/products/${f.slug}`} target="_blank" rel="noopener" className="abtn abtn-line">View in shop ↗</a>}
          <button className="abtn" disabled={busy || uploading}>{busy ? "Saving…" : "Save"}</button>
        </div>
      </div>
      {err && <div className="adm-err">{err}</div>}
      {msg && <div className="adm-ok">{msg}</div>}

      <div className="form-grid">
        <section className="panel">
          <h2>Details</h2>
          <label>Name<input value={f.name} onChange={(e) => set("name", e.target.value)} required /></label>
          <div className="row">
            <label>Category
              <select value={f.category_id} onChange={(e) => set("category_id", e.target.value)}>
                <option value="">None</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label>Web address (slug)<input value={f.slug || ""} onChange={(e) => set("slug", e.target.value)} placeholder="made from the name if empty" /></label>
          </div>
          <label>Short description <small>(shown on cards and under the name)</small>
            <input value={f.short_description || ""} onChange={(e) => set("short_description", e.target.value)} maxLength={300} />
          </label>
          <label>Full description<textarea rows={6} value={f.description || ""} onChange={(e) => set("description", e.target.value)} /></label>
        </section>

        <section className="panel">
          <h2>Settings</h2>
          <label className="check"><input type="checkbox" checked={f.is_active} onChange={(e) => set("is_active", e.target.checked)} /> On sale (shown in the shop)</label>
          <label className="check"><input type="checkbox" checked={f.is_featured} onChange={(e) => set("is_featured", e.target.checked)} /> Popular (shown on the home page)</label>
          <div className="row">
            <label>HSN code<input value={f.hsn_code || ""} onChange={(e) => set("hsn_code", e.target.value)} /></label>
            <label>GST %<input type="number" step="0.01" value={f.gst_rate} onChange={(e) => set("gst_rate", e.target.value)} /></label>
          </div>
          <label>Sort order <small>(lower shows first)</small><input type="number" value={f.sort_order} onChange={(e) => set("sort_order", e.target.value)} /></label>
          <h2 className="mt">Search engines</h2>
          <label>Page title<input value={f.meta_title || ""} onChange={(e) => set("meta_title", e.target.value)} placeholder="uses the name if empty" /></label>
          <label>Page description<textarea rows={2} value={f.meta_description || ""} onChange={(e) => set("meta_description", e.target.value)} placeholder="uses the short description if empty" /></label>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Options and prices <small>(pack size and/or colour; each option is bought separately)</small></h2>
          <button type="button" className="abtn abtn-line sm" onClick={() => set("variants", [...f.variants, { ...NEW_VARIANT }])}>+ Add option</button>
        </div>
        <table className="tbl edit cards">
          <thead>
            <tr><th>SKU *</th><th>Pack size</th><th>Colour</th><th className="r">MRP ₹ *</th><th className="r">Offer price ₹ *</th><th className="r">Off</th><th className="r">Stock</th><th className="r">Weight g</th><th>On sale</th><th></th></tr>
          </thead>
          <tbody>
            {f.variants.map((v, i) => (
              <tr key={v.id ?? `n${i}`}>
                <td data-l="SKU *"><input value={v.sku} onChange={(e) => setVar(i, "sku", e.target.value)} required /></td>
                <td data-l="Pack size"><input value={v.size || ""} onChange={(e) => setVar(i, "size", e.target.value)} placeholder="e.g. 1.5 kg" /></td>
                <td data-l="Colour"><input value={v.colour || ""} onChange={(e) => setVar(i, "colour", e.target.value)} placeholder="optional" /></td>
                <td data-l="MRP ₹ *"><input className="r" type="number" step="0.01" min="0" value={v.mrp} onChange={(e) => setVar(i, "mrp", e.target.value)} required /></td>
                <td data-l="Offer price ₹ *"><input className="r" type="number" step="0.01" min="0" value={v.price} onChange={(e) => setVar(i, "price", e.target.value)} required /></td>
                <td className="r adm-muted" data-l="Off">{off(v)}</td>
                <td data-l="Stock"><input className="r" type="number" value={v.stock} onChange={(e) => setVar(i, "stock", e.target.value)} /></td>
                <td data-l="Weight g"><input className="r" type="number" min="0" value={v.weight_grams} onChange={(e) => setVar(i, "weight_grams", e.target.value)} /></td>
                <td className="c" data-l="On sale"><input type="checkbox" checked={v.is_active} onChange={(e) => setVar(i, "is_active", e.target.checked)} /></td>
                <td><button type="button" className="x" title="Remove option" onClick={() => set("variants", f.variants.filter((_, j) => j !== i))}>×</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {f.variants.length === 0 && <p className="adm-muted">Add at least one option so the product can be bought.</p>}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Photos <small>(upload from your computer or phone, or paste a link; press Save after)</small></h2>
          <div className="head-btns">
            <PhotoUpload multiple label="Upload photos" onError={setErr} onBusy={setUploading}
              onAdd={(url) => setF((x) => ({ ...x, images: [...x.images.filter((im) => im.url.trim()), { url, alt: "" }] }))} />
            <button type="button" className="abtn abtn-line sm" onClick={() => set("images", [...f.images, { url: "", alt: "" }])}>+ Add by link</button>
          </div>
        </div>
        {f.images.length === 0 && <p className="adm-muted">No photos. The shop shows a colour tile instead.</p>}
        {f.images.map((im, i) => (
          <div key={i} className="img-row">
            <div className="thumb big">{im.url ? <img src={im.url} alt="" /> : <span />}</div>
            <input value={im.url} onChange={(e) => setImg(i, "url", e.target.value)} placeholder="https://…" />
            <input value={im.alt || ""} onChange={(e) => setImg(i, "alt", e.target.value)} placeholder="Short text about the photo" />
            <span className="adm-muted small">{i === 0 ? "Main photo" : ""}</span>
            <button type="button" className="x" onClick={() => set("images", f.images.filter((_, j) => j !== i))}>×</button>
          </div>
        ))}
      </section>

      <div className="foot-btns">
        {id ? <button type="button" className="abtn abtn-danger" onClick={remove}>Delete product</button> : <span />}
        <button className="abtn" disabled={busy || uploading}>{busy ? "Saving…" : "Save"}</button>
      </div>
    </form>
  );
}
