"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { adminApi, fmtDate, getSession, rs, STATUS_LABEL, PAY_METHOD } from "@/lib/adminApi";
import { Loading, Empty } from "@/components/admin/AdminUI";
import Icon from "@/components/Icon";

// UPI payment check: UTR, the customer's screenshot (admins only) and the
// two choices after looking at the bank app. Nothing is marked paid by itself.
function UpiCheck({ o, onDone }) {
  const [img, setImg] = useState(null);
  const [reason, setReason] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!o.has_proof) { setImg(null); return; }
    let url;
    fetch(`/api/admin/orders/${o.id}/payment-proof`, { headers: { Authorization: `Bearer ${getSession()?.token}` } })
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => { if (b) { url = URL.createObjectURL(b); setImg(url); } })
      .catch(() => {});
    return () => url && URL.revokeObjectURL(url);
  }, [o.id, o.has_proof, o.upi_utr]);

  async function act(action) {
    if (action === "paid" && !window.confirm(`Mark ${o.number} as paid (${rs(o.total)})? Do this only after you see the money in the bank app.`)) return;
    setBusy(true); setErr("");
    try { onDone(await adminApi(`/orders/${o.id}/upi`, { method: "POST", body: { action, note: reason || null } }), action); setRejecting(false); setReason(""); }
    catch (ex) { setErr(ex.message); }
    setBusy(false);
  }

  const st = o.payment_status;
  return (
    <section className={`panel upi-check${st === "to_check" ? " due" : ""}`}>
      <h2><Icon name="wallet" /> UPI payment · <span className={`tag p-${st}`}>{STATUS_LABEL[st]}</span></h2>
      {err && <div className="adm-err">{err}</div>}
      {!o.upi_utr ? (
        <p className="adm-muted">{st === "paid" ? "Marked paid." : "The customer has not sent a UTR yet."}
          {o.payment_note && st !== "paid" && <> Last message to the customer: “{o.payment_note}”</>}</p>
      ) : (
        <div className="upi-check-in">
          <dl className="kv">
            <dt>UTR</dt><dd><b className="mono">{o.upi_utr}</b></dd>
            <dt>Amount due</dt><dd><b>{rs(o.total)}</b></dd>
            <dt>Sent on</dt><dd>{fmtDate(o.upi_sent_at)}</dd>
            <dt>Screenshot</dt><dd>{o.has_proof ? (img ? <a href={img} target="_blank" rel="noopener">Open full size</a> : "Loading…") : "Not added"}</dd>
          </dl>
          {img && <a href={img} target="_blank" rel="noopener" className="upi-proof"><img src={img} alt="Payment screenshot from the customer" /></a>}
        </div>
      )}
      {st === "to_check" && (
        <>
          <p className="adm-muted small">Find a payment of {rs(o.total)} with this UTR in your bank or UPI business app before marking it paid.</p>
          {rejecting ? (
            <div className="upi-reject">
              <label>Message to the customer <small>(optional)</small>
                <input value={reason} maxLength={250} onChange={(e) => setReason(e.target.value)}
                  placeholder="We could not find this payment. Please check the UTR and send it again." /></label>
              <div className="btn-row">
                <button type="button" className="abtn abtn-danger" disabled={busy} onClick={() => act("reject")}>Reject UTR</button>
                <button type="button" className="abtn abtn-line" disabled={busy} onClick={() => setRejecting(false)}>Back</button>
              </div>
            </div>
          ) : (
            <div className="btn-row">
              <button type="button" className="abtn abtn-ok" disabled={busy} onClick={() => act("paid")}><Icon name="check" /> Mark paid</button>
              <button type="button" className="abtn abtn-line" disabled={busy} onClick={() => setRejecting(true)}>Reject…</button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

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
      {o.payment_method === "upi" && (
        <UpiCheck o={o} onDone={(d, action) => { fill(d); setMsg(action === "paid" ? "Marked paid" : "UTR rejected. The customer can send it again from their order page."); }} />
      )}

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
            <dt>Payment by</dt><dd>{PAY_METHOD[o.payment_method] || o.payment_method || "-"}</dd>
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

          {o.payment_method === "razorpay" && (
            <>
              <h2 className="mt">Payment details</h2>
              <dl className="kv">
                <dt>Razorpay order</dt><dd>{o.razorpay_order_id || "-"}</dd>
                <dt>Razorpay payment</dt><dd>{o.razorpay_payment_id || "-"}</dd>
              </dl>
            </>
          )}
        </form>
      </div>
    </>
  );
}
