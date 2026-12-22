"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi, fmtDate, rs, STATUS_LABEL, PAY_METHOD } from "@/lib/adminApi";
import { Loading, Empty } from "@/components/admin/AdminUI";

export default function OrdersAdmin() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [days, setDays] = useState("");
  const [payment, setPayment] = useState(null); // null until read from the link (?payment=to_check)
  const [err, setErr] = useState("");

  useEffect(() => { setPayment(new URLSearchParams(window.location.search).get("payment") || ""); }, []);

  useEffect(() => {
    if (payment === null) return;
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (payment) p.set("payment", payment);
    if (q) p.set("q", q);
    if (days) p.set("days", days);
    const t = setTimeout(() => adminApi(`/orders?${p}`).then(setData).catch((e) => setErr(e.message)), 200);
    return () => clearTimeout(t);
  }, [status, q, days, payment]);

  const orders = data?.orders;
  const total = orders?.reduce((s, o) => s + Number(o.total), 0) ?? 0;

  return (
    <>
      <div className="page-head"><h1>Orders {orders && <small>({orders.length})</small>}</h1></div>
      <div className="bar">
        <input placeholder="Order no, name or phone" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {(data?.statuses || []).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <select value={payment || ""} onChange={(e) => setPayment(e.target.value)}>
          <option value="">All payments</option>
          {["to_check", "unpaid", "paid", "failed", "refunded"].map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <select value={days} onChange={(e) => setDays(e.target.value)}>
          <option value="">Any date</option>
          <option value="1">Today and yesterday</option>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
        </select>
        {orders && orders.length > 0 && <span className="bar-sum">Total <b>{rs(total)}</b></span>}
      </div>
      {err && <div className="adm-err">{err}</div>}
      {!orders ? <Loading /> : orders.length === 0 ? <Empty icon="bag">No orders found.</Empty> : (
        <table className="tbl panel cards">
          <thead>
            <tr><th>Order</th><th>Date</th><th>Customer</th><th>Phone</th><th>City</th><th>Status</th><th>Payment</th><th className="r">Total</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/admin/orders/${o.id}`}><b>{o.number}</b></Link></td>
                <td>{fmtDate(o.created_at)}</td>
                <td>{o.name}</td>
                <td>{o.phone}</td>
                <td>{o.city}</td>
                <td><span className={`tag t-${o.status}`}>{STATUS_LABEL[o.status]}</span></td>
                <td><span className={`tag p-${o.payment_status}`}>{STATUS_LABEL[o.payment_status]}</span> <small className="adm-muted">{PAY_METHOD[o.payment_method] || ""}</small></td>
                <td className="r">{rs(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
