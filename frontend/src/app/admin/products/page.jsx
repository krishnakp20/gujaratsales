"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi, rs } from "@/lib/adminApi";
import { Loading, Empty } from "@/components/admin/AdminUI";

export default function ProductsAdmin() {
  const [rows, setRows] = useState(null);
  const [cats, setCats] = useState([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [status, setStatus] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => { adminApi("/categories").then(setCats).catch(() => {}); }, []);
  useEffect(() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (cat) p.set("category_id", cat);
    if (status) p.set("status", status);
    const t = setTimeout(() => adminApi(`/products?${p}`).then(setRows).catch((e) => setErr(e.message)), 200);
    return () => clearTimeout(t);
  }, [q, cat, status]);

  return (
    <>
      <div className="page-head">
        <h1>Products {rows && <small>({rows.length})</small>}</h1>
        <Link href="/admin/products/new" className="abtn">+ Add product</Link>
      </div>
      <div className="bar">
        <input placeholder="Search name or SKU" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">All categories</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">On sale and hidden</option>
          <option value="active">On sale</option>
          <option value="hidden">Hidden</option>
        </select>
      </div>
      {err && <div className="adm-err">{err}</div>}
      {!rows ? <Loading /> : rows.length === 0 ? <Empty icon="box">No products found.</Empty> : (
        <table className="tbl panel cards">
          <thead>
            <tr><th></th><th>Name</th><th>Category</th><th className="r">Options</th><th className="r">Price</th><th className="r">Stock</th><th>Status</th></tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td className="thumb">{p.image_url ? <img src={p.image_url} alt="" /> : <span />}</td>
                <td className="full"><Link href={`/admin/products/${p.id}`}><b>{p.name}</b></Link>{p.is_featured && <span className="tag t-star">Popular</span>}</td>
                <td>{p.category || <span className="adm-muted">None</span>}</td>
                <td className="r" data-l="Options">{p.variant_count}</td>
                <td className="r">{p.price_min === p.price_max ? rs(p.price_min) : `${rs(p.price_min)} – ${rs(p.price_max)}`}</td>
                <td className={`r ${p.stock === 0 ? "bad" : p.stock <= 5 ? "warn" : ""}`} data-l="Stock">{p.stock}</td>
                <td>{p.is_active ? <span className="tag t-delivered">On sale</span> : <span className="tag t-cancelled">Hidden</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
