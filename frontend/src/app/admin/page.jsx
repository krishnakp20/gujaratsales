"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi, fmtDate, rs, STATUS_LABEL } from "@/lib/adminApi";
import Icon from "@/components/Icon";
import { Loading, Empty } from "@/components/admin/AdminUI";

// Orders of the last 14 days, one bar per day (value of orders, cancelled and
// returned left out). Built from the existing orders list; no extra API.
function SalesChart({ orders }) {
  const days = [...Array(14)].map((_, i) => {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - 13 + i);
    return { d, key: d.toDateString(), value: 0, count: 0 };
  });
  const byKey = Object.fromEntries(days.map((x) => [x.key, x]));
  for (const o of orders) {
    if (o.status === "cancelled" || o.status === "returned") continue;
    const x = byKey[new Date(o.created_at).toDateString()];
    if (x) { x.value += Number(o.total) || 0; x.count += 1; }
  }
  const max = Math.max(...days.map((x) => x.value), 1);
  const total = days.reduce((a, x) => a + x.value, 0);
  const count = days.reduce((a, x) => a + x.count, 0);
  const label = (d) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  return (
    <section className="panel chart-panel">
      <div className="panel-head">
        <div><h2>Orders, last 14 days</h2><p className="adm-muted small">Value of orders placed each day. Cancelled and returned left out.</p></div>
        <div className="chart-sum"><b>{rs(total)}</b><span>{count} order{count === 1 ? "" : "s"}</span></div>
      </div>
      <div className="chart" role="img" aria-label={`Orders in the last 14 days: ${count} orders worth ${rs(total)}`}>
        {days.map((x, i) => (
          <div key={x.key} className="chart-col" tabIndex={0}>
            <span className="chart-tip"><b>{label(x.d)}</b>{rs(x.value)} · {x.count} order{x.count === 1 ? "" : "s"}</span>
            <span className={`chart-bar${x.value ? "" : " zero"}`} style={{ height: `${Math.max((x.value / max) * 100, x.value ? 3 : 0)}%` }} />
            <small className={i % 2 === 0 ? "m-hide" : ""}>{i === 13 ? "Today" : label(x.d)}</small>
          </div>
        ))}
      </div>
      <table className="sr-only">
        <thead><tr><th>Day</th><th>Orders</th><th>Value</th></tr></thead>
        <tbody>{days.map((x) => <tr key={x.key}><td>{label(x.d)}</td><td>{x.count}</td><td>{rs(x.value)}</td></tr>)}</tbody>
      </table>
    </section>
  );
}

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [recent, setRecent] = useState(null);
  useEffect(() => {
    adminApi("/stats").then(setD).catch((e) => setErr(e.message));
    adminApi("/orders?days=14").then((r) => setRecent(r.orders || [])).catch(() => setRecent(false));
  }, []);

  if (err) return <div className="adm-err">{err}</div>;
  if (!d) return <Loading tiles />;

  const tiles = [
    ["Sales today", rs(d.sales_today), null, "rupee"],
    ["Sales this month", rs(d.sales_month), null, "chart"],
    ["Orders today", d.orders_today, null, "bag"],
    ["Orders to send", d.orders_pending, "/admin/orders", "truck"],
    ["Products on sale", d.products, "/admin/products", "box"],
    ["Customers", d.customers, "/admin/customers", "users"],
  ];

  return (
    <>
      <div className="page-head"><div><h1>Dashboard</h1><p className="adm-muted small">Sales count paid orders only.</p></div>
        <Link href="/admin/orders" className="abtn abtn-line"><Icon name="bag" /> View orders</Link></div>
      {d.payments_to_check > 0 && (
        <Link href="/admin/orders?payment=to_check" className="adm-alert"><Icon name="alert" />
          <span><b>{d.payments_to_check} UPI {d.payments_to_check === 1 ? "payment" : "payments"} to check.</b> Check your bank app, then mark each order paid or reject it.</span>
          <Icon name="arrow" /></Link>
      )}
      <div className="tiles">
        {tiles.map(([label, value, href, ic]) => {
          const inner = <><i className="tile-ic"><Icon name={ic} /></i><span>{label}</span><b>{value}</b>{href && <Icon name="arrow" className="tile-go" />}</>;
          return href ? <Link key={label} href={href} className="tile">{inner}</Link> : <div key={label} className="tile">{inner}</div>;
        })}
      </div>
      {recent && <SalesChart orders={recent} />}

      <div className="two">
        <section className="panel">
          <div className="panel-head"><h2>Recent orders</h2><Link href="/admin/orders">All orders</Link></div>
          {d.recent_orders.length === 0 ? <Empty icon="bag">No orders yet.</Empty> : (
            <table className="tbl cards">
              <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Status</th><th className="r">Total</th></tr></thead>
              <tbody>
                {d.recent_orders.map((o) => (
                  <tr key={o.id}>
                    <td className="nowrap"><Link href={`/admin/orders/${o.id}`}>{o.number}</Link></td>
                    <td className="nowrap">{fmtDate(o.created_at)}</td>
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
          <div className="panel-head"><h2><Icon name="alert" className="h-ic" /> Low stock <small>(5 or less)</small></h2><Link href="/admin/products">Products</Link></div>
          {d.low_stock.length === 0 ? <Empty icon="check">All options have stock.</Empty> : (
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
