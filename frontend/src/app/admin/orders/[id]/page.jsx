"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { adminApi, fmtDate, rs, STATUS_LABEL } from "@/lib/adminApi";
import { Loading, Empty } from "@/components/admin/AdminUI";

export default function OrderDetail({ params }) {
  const { id } = use(params);
  const [o, setO] = useState(null);
  const [f, setF] = useState(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  const fill = (d) => {
    setO(d);
    setF({ status: d.status, payment_status: d.payment_status, courier_name: d.courier_name || "", awb_code: d.awb_code || "", note: d.note || "" });
  };
  useEffect(() => { adminApi(`/orders/${id}`).then(fill).catch((e) => setErr(e.message)); }, [id]);

  async function save(e) {
    e.preventDefault();
    setErr(""); setMsg("");
    try { fill(await adminApi(`/orders/${id}`, { method: "PATCH", body: f })); setMsg("Saved"); }
    catch (ex) { setErr(ex.message); }
  }

  if (!o) return err ? <div className="adm-err">{err}</div> : <Loading rows={6} />;
  const set = (k, v) => setF({ ...f, [k]: v });

  return (
    <>
      <div className="page-head">
        <h1><Link href="/admin/orders" className="back">Orders</Link> / {o.number}</h1>
        <span className={`tag t-${o.status} lg`}>{STATUS_LABEL[o.status]}</span>
      </div>
      {err && <div className="adm-err">{err}</div>}
      {msg && <div className="adm-ok">{msg}</div>}

      <div className="form-grid">
        <section className="panel">
          <h2>Items</h2>
          <table className="tbl cards">
            <thead><tr><th>Product</th><th>Option</th><th>SKU</th><th className="r">Price</th><th className="r">Qty</th><th className="r">Amount</th></tr></thead>
            <tbody>
              {o.items.map((i, n) => (
                <tr key={n}>
                  <td className="full">{i.product_name}</td><td>{i.variant_label}</td><td className="adm-muted">{i.sku}</td>
                  <td className="r">{rs(i.price)}</td><td className="r" data-l="Qty">{i.quantity}</td><td className="r end">{rs(i.line_total)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td colSpan={5} className="r">Items</td><td className="r">{rs(o.subtotal)}</td></tr>
              <tr><td colSpan={5} className="r">Shipping</td><td className="r">{rs(o.shipping_charge)}</td></tr>
              {Number(o.discount) > 0 && <tr><td colSpan={5} className="r">Discount</td><td className="r">−{rs(o.discount)}</td></tr>}
              <tr className="total"><td colSpan={5} className="r">Total</td><td className="r">{rs(o.total)}</td></tr>
            </tfoot>
          </table>

          <h2 className="mt">Customer and delivery</h2>
          <dl className="kv">
            <dt>Name</dt><dd>{o.name}</dd>
            <dt>Phone</dt><dd><a href={`tel:${o.phone}`}>{o.phone}</a></dd>
            <dt>Email</dt><dd>{o.email || "-"}</dd>
            <dt>Address</dt><dd>{o.address || "-"}</dd>
            {o.gstin && <><dt>GSTIN</dt><dd>{o.gstin}</dd></>}
            <dt>Payment by</dt><dd>{o.payment_method === "cod" ? "Cash on delivery" : o.payment_method === "razorpay" ? "Online (Razorpay)" : o.payment_method || "-"}</dd>
            {o.customer_note && <><dt>Customer note</dt><dd>{o.customer_note}</dd></>}
            <dt>Placed on</dt><dd>{fmtDate(o.created_at)}</dd>
          </dl>
        </section>

        <form className="panel" onSubmit={save}>
          <h2>Update order</h2>
          <label>Order status
            <select value={f.status} onChange={(e) => set("status", e.target.value)}>
              {o.statuses.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </label>
          <label>Payment
            <select value={f.payment_status} onChange={(e) => set("payment_status", e.target.value)}>
              {o.payment_statuses.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </label>
          <div className="row">
            <label>Courier<input value={f.courier_name} onChange={(e) => set("courier_name", e.target.value)} /></label>
            <label>Tracking no (AWB)<input value={f.awb_code} onChange={(e) => set("awb_code", e.target.value)} /></label>
          </div>
          <label>Note<textarea rows={3} value={f.note} onChange={(e) => set("note", e.target.value)} /></label>
          <button className="abtn">Save</button>

          <h2 className="mt">Payment details</h2>
          <dl className="kv">
            <dt>Method</dt><dd>{o.payment_method || "-"}</dd>
            <dt>Razorpay order</dt><dd>{o.razorpay_order_id || "-"}</dd>
            <dt>Razorpay payment</dt><dd>{o.razorpay_payment_id || "-"}</dd>
          </dl>
        </form>
      </div>
    </>
  );
}
