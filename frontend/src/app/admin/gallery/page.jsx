"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/adminApi";
import Icon from "@/components/Icon";
import { Loading, Empty } from "@/components/admin/AdminUI";
import PhotoUpload from "@/components/admin/PhotoUpload";

// Photos for the shop's Gallery page (About us > Gallery). Upload a photo or
// paste a web link, the same as product photos.
const BLANK = { url: "", caption: "", sort_order: 0, is_active: true };

export default function GalleryAdmin() {
  const [rows, setRows] = useState(null);
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState("");

  const load = () => adminApi("/gallery").then(setRows).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    setErr("");
    try {
      const body = { ...edit, sort_order: Number(edit.sort_order || 0), caption: edit.caption || null };
      await adminApi(edit.id ? `/gallery/${edit.id}` : "/gallery", { method: edit.id ? "PUT" : "POST", body });
      setEdit(null);
      load();
    } catch (ex) { setErr(ex.message); }
  }

  async function remove(g) {
    if (!confirm(`Delete this photo${g.caption ? ` "${g.caption}"` : ""}? This cannot be undone.`)) return;
    setErr("");
    try { await adminApi(`/gallery/${g.id}`, { method: "DELETE" }); load(); } catch (ex) { setErr(ex.message); }
  }

  const set = (k, v) => setEdit({ ...edit, [k]: v });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Gallery {rows && <small>({rows.length})</small>}</h1>
          <p className="adm-muted small">Photos on the shop&apos;s Gallery page. Until you add one, the page shows your product photos.</p>
        </div>
        <div className="head-btns">
          <a href="/gallery" target="_blank" rel="noopener" className="abtn abtn-line"><Icon name="external" /> View page</a>
          <button className="abtn" onClick={() => setEdit({ ...BLANK })}><Icon name="plus" /> Add photo</button>
        </div>
      </div>
      {err && <div className="adm-err">{err}</div>}

      {edit && (
        <form className="panel gal-form" onSubmit={save}>
          <span className="gal-prev">{edit.url ? <img src={edit.url} alt="" /> : <Icon name="image" />}</span>
          <div>
            <h2>{edit.id ? "Edit photo" : "New photo"}</h2>
            <PhotoUpload onError={setErr} onAdd={(url) => setEdit((x) => x && { ...x, url })} />
            <label className="mt-sm">Or paste a photo link<input value={edit.url} onChange={(e) => set("url", e.target.value)} placeholder="https://…" required /></label>
            <div className="row">
              <label>Caption <small>(optional)</small><input value={edit.caption || ""} onChange={(e) => set("caption", e.target.value)} maxLength={200} /></label>
              <label className="narrow">Sort order<input type="number" value={edit.sort_order} onChange={(e) => set("sort_order", e.target.value)} /></label>
            </div>
            <label className="check"><input type="checkbox" checked={edit.is_active} onChange={(e) => set("is_active", e.target.checked)} /> Shown in the gallery</label>
            <div className="head-btns">
              <button className="abtn">Save</button>
              <button type="button" className="abtn abtn-line" onClick={() => setEdit(null)}>Cancel</button>
            </div>
          </div>
        </form>
      )}

      {!rows ? <Loading rows={3} /> : rows.length === 0 ? <Empty icon="image">No photos yet. Use Add photo to start.</Empty> : (
        <div className="gal-admin">
          {rows.map((g) => (
            <div key={g.id} className={`gal-card${g.is_active ? "" : " off"}`}>
              <span className="gal-img"><img src={g.url} alt={g.caption || ""} loading="lazy" /></span>
              <div className="gal-meta">
                <b>{g.caption || <span className="adm-muted">No caption</span>}</b>
                <span className="adm-muted small">Sort {g.sort_order} · {g.is_active ? "Shown" : "Hidden"}</span>
              </div>
              <div className="gal-btns">
                <button className="link" onClick={() => setEdit({ ...g })}>Edit</button>
                <button className="link bad" onClick={() => remove(g)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
