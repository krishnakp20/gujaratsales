"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/adminApi";
import { Loading, Empty } from "@/components/admin/AdminUI";
import PhotoUpload from "@/components/admin/PhotoUpload";

const BLANK = { name: "", slug: "", description: "", image_url: "", sort_order: 0, is_active: true };

export default function CategoriesAdmin() {
  const [rows, setRows] = useState(null);
  const [edit, setEdit] = useState(null); // {id?: number, ...fields}
  const [err, setErr] = useState("");

  const load = () => adminApi("/categories").then(setRows).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    setErr("");
    try {
      const body = { ...edit, sort_order: Number(edit.sort_order || 0) };
      await adminApi(edit.id ? `/categories/${edit.id}` : "/categories", { method: edit.id ? "PUT" : "POST", body });
      setEdit(null);
      load();
    } catch (ex) { setErr(ex.message); }
  }

  async function remove(c) {
    if (!confirm(`Delete category "${c.name}"? This cannot be undone.`)) return;
    setErr("");
    try { await adminApi(`/categories/${c.id}`, { method: "DELETE" }); load(); } catch (ex) { setErr(ex.message); }
  }

  const set = (k, v) => setEdit({ ...edit, [k]: v });

  return (
    <>
      <div className="page-head">
        <h1>Categories</h1>
        <button className="abtn" onClick={() => setEdit({ ...BLANK })}>+ Add category</button>
      </div>
      {err && <div className="adm-err">{err}</div>}

      {edit && (
        <form className="panel" onSubmit={save}>
          <h2>{edit.id ? `Edit ${edit.name}` : "New category"}</h2>
          <div className="row">
            <label>Name<input value={edit.name} onChange={(e) => set("name", e.target.value)} required autoFocus /></label>
            <label>Web address (slug)<input value={edit.slug || ""} onChange={(e) => set("slug", e.target.value)} placeholder="made from the name if empty" /></label>
            <label className="narrow">Sort order<input type="number" value={edit.sort_order} onChange={(e) => set("sort_order", e.target.value)} /></label>
          </div>
          <label>Description<input value={edit.description || ""} onChange={(e) => set("description", e.target.value)} /></label>
          <div className="img-field">
            <div className="thumb big">{edit.image_url ? <img src={edit.image_url} alt="" /> : <span />}</div>
            <PhotoUpload onError={setErr} onAdd={(url) => setEdit((x) => x && { ...x, image_url: url })} />
            <label>Or paste a photo link<input value={edit.image_url || ""} onChange={(e) => set("image_url", e.target.value)} placeholder="https://…" /></label>
          </div>
          <label className="check"><input type="checkbox" checked={edit.is_active} onChange={(e) => set("is_active", e.target.checked)} /> Shown in the shop</label>
          <div className="head-btns">
            <button className="abtn">Save</button>
            <button type="button" className="abtn abtn-line" onClick={() => setEdit(null)}>Cancel</button>
          </div>
        </form>
      )}

      {!rows ? <Loading rows={4} /> : (
        <table className="tbl panel cards">
          <thead><tr><th>Name</th><th>Web address</th><th className="r">Products</th><th className="r">Sort</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="full"><b>{c.name}</b>{c.description && <div className="adm-muted small">{c.description}</div>}</td>
                <td className="adm-muted m-hide">/products?category={c.slug}</td>
                <td className="r" data-l="Products">{c.product_count}</td>
                <td className="r" data-l="Sort">{c.sort_order}</td>
                <td>{c.is_active ? <span className="tag t-delivered">Shown</span> : <span className="tag t-cancelled">Hidden</span>}</td>
                <td className="r nowrap">
                  <button className="link" onClick={() => setEdit({ ...c })}>Edit</button>
                  <button className="link bad" onClick={() => remove(c)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
