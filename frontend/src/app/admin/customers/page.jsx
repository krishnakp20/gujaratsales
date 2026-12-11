"use client";

import { useEffect, useState } from "react";
import { adminApi, fmtDate, rs } from "@/lib/adminApi";
import { Loading, Empty } from "@/components/admin/AdminUI";

export default function CustomersAdmin() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    const t = setTimeout(() => adminApi(`/customers${q ? `?q=${encodeURIComponent(q)}` : ""}`).then(setRows).catch((e) => setErr(e.message)), 200);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <>
      <div className="page-head"><h1>Customers {rows && <small>({rows.length})</small>}</h1></div>
      <div className="bar"><input placeholder="Name, phone or email" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {err && <div className="adm-err">{err}</div>}
      {!rows ? <Loading /> : rows.length === 0 ? <Empty icon="users">No customers yet.</Empty> : (
        <table className="tbl panel cards">
          <thead><tr><th>Name</th><th>Phone</th><th>Email</th><th>GSTIN</th><th>Joined</th><th className="r">Orders</th><th className="r">Spent</th><th>Last order</th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td><b>{c.name}</b></td><td>{c.phone}</td><td className="full">{c.email}</td><td data-l="GSTIN">{c.gstin || "-"}</td>
                <td data-l="Joined">{fmtDate(c.created_at, false)}</td><td className="r" data-l="Orders">{c.orders}</td>
                <td className="r" data-l="Spent">{rs(c.spent)}</td><td className="full" data-l="Last order">{fmtDate(c.last_order, false) || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="adm-muted small">Spent leaves out cancelled orders.</p>
    </>
  );
}
