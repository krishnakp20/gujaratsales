"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi, fmtDate, rs, STATUS_LABEL } from "@/lib/adminApi";

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { adminApi("/stats").then(setD).catch((e) => setErr(e.message)); }, []);

  if (err) return <div className="adm-err">{err}</div>;
  if (!d) return <p className="adm-muted">Loading…</p>;

  const tiles = [
    ["Sales today", rs(d.sales_today)],
    ["Sales this month", rs(d.sales_month)],
    ["Orders today", d.orders_today],
    ["Orders to send", d.orders_pending, "/admin/orders"],
    ["Products on sale", d.products, "/admin/products"],
    ["Customers", d.customers, "/admin/customers"],
  ];

  return (
    <>
      <h1>Dashboard</h1>
      <div className="tiles">
        {tiles.map(([label, value, href]) => {
          const inner = <><span>{label}</span><b>{value}</b></>;
          return href ? <Link key={label} href={href} className="tile">{inner}</Link> : <div key={label} className="tile">{inner}</div>;
        })}
      </div>
      <p className="adm-muted small">Sales count paid orders only.</p>

      <div className="two">
        <section className="panel">
          <div className="panel-head"><h2>Recent orders</h2><Link href="/admin/orders">All orders</Link></div>
          {d.recent_orders.length === 0 ? <p className="adm-muted">No orders yet.</p> : (
            <table className="tbl cards">
              <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Status</th><th className="r">Total</th></tr></thead>
              <tbody>
                {d.recent_orders.map((o) => (
                  <tr key={o.id}>
                    <td><Link href={`/admin/orders/${o.id}`}>{o.number}</Link></td>
                    <td>{fmtDate(o.created_at)}</td>
                    <td>{o.name}</td>
                    <td><span className={`tag t-${o.status}`}>{STATUS_LABEL[o.status]}</span></td>
                    <td className="r end">{rs(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Low stock (5 or less)</h2><Link href="/admin/products">Products</Link></div>
          {d.low_stock.length === 0 ? <p className="adm-muted">All options have stock.</p> : (
            <table className="tbl">
              <thead><tr><th>Product</th><th>Option</th><th className="r">Stock</th></tr></thead>
              <tbody>
                {d.low_stock.map((v) => (
                  <tr key={v.sku}>
                    <td><Link href={`/admin/products/${v.product_id}`}>{v.product}</Link></td>
                    <td>{v.option}</td>
                    <td className={`r ${v.stock === 0 ? "bad" : "warn"}`}>{v.stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </>
  );
}
