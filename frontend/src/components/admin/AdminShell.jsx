"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSession, signOut } from "@/lib/adminApi";

const MENU = [
  ["/admin", "Dashboard", "M3 13h8V3H3zm10 8h8V11h-8zM3 21h8v-6H3zm10-18v6h8V3z"],
  ["/admin/orders", "Orders", "M7 4h10l1 4H6zm-1 4h12v12H6zm3 4h6"],
  ["/admin/products", "Products", "M12 2 3 7v10l9 5 9-5V7zm0 2.3L18.7 8 12 11.7 5.3 8zM5 9.7l6 3.3v6.6l-6-3.3zm8 9.9V13l6-3.3v6.6z"],
  ["/admin/categories", "Categories", "M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"],
  ["/admin/customers", "Customers", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-4 0-8 2-8 5v1h16v-1c0-3-4-5-8-5z"],
];

export default function AdminShell({ children }) {
  const path = usePathname();
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [ready, setReady] = useState(false);
  const isLogin = path === "/admin/login";

  useEffect(() => {
    const s = getSession();
    if (!s?.token && !isLogin) { router.replace("/admin/login"); return; }
    setMe(s);
    setReady(true);
  }, [path, isLogin, router]);

  if (isLogin) return <div className="adm adm-login-wrap">{children}</div>;
  if (!ready) return <div className="adm adm-loading">Loading…</div>;

  const active = (href) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

  return (
    <div className="adm">
      <aside className="adm-side">
        <Link href="/admin" className="adm-brand"><span className="adm-chip"><img src="/logo.svg" alt="" /></span> Admin</Link>
        <nav>
          {MENU.map(([href, label, icon]) => (
            <Link key={href} href={href} className={active(href) ? "on" : ""}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>{label}
            </Link>
          ))}
        </nav>
        <a href="/" target="_blank" rel="noopener" className="adm-view">View shop ↗</a>
      </aside>
      <div className="adm-main">
        <header className="adm-top">
          <span />
          <div className="adm-user">
            <span>{me?.name}</span>
            <button type="button" onClick={signOut}>Sign out</button>
          </div>
        </header>
        <div className="adm-body">{children}</div>
      </div>
    </div>
  );
}
