"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSession, signOut } from "@/lib/adminApi";
import Icon from "@/components/Icon";

const MENU = [
  ["/admin", "Dashboard", "home"],
  ["/admin/orders", "Orders", "bag"],
  ["/admin/products", "Products", "box"],
  ["/admin/categories", "Categories", "grid"],
  ["/admin/customers", "Customers", "users"],
  ["/admin/gallery", "Gallery", "image"],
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
  if (!ready) return <div className="adm adm-loading"><span className="spin dark" /></div>;

  const active = (href) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  const here = MENU.find(([href]) => active(href));

  return (
    <div className="adm">
      <aside className="adm-side">
        <Link href="/admin" className="adm-brand"><span className="adm-chip"><img src="/logo.png" alt="" /></span><span>Gujarat Sales<small>Admin</small></span></Link>
        <span className="adm-menu-label">Menu</span>
        <nav>
          {MENU.map(([href, label, icon]) => (
            <Link key={href} href={href} className={active(href) ? "on" : ""}>
              <Icon name={icon} /><span>{label}</span>
            </Link>
          ))}
        </nav>
        <a href="/" target="_blank" rel="noopener" className="adm-view"><Icon name="external" /><span>View shop</span></a>
      </aside>
      <div className="adm-main">
        <header className="adm-top">
          <span className="adm-where">{here ? here[1] : "Admin"}</span>
          <div className="adm-user">
            <span className="adm-avatar" aria-hidden="true">{(me?.name || "A").trim().charAt(0).toUpperCase()}</span>
            <span className="adm-name">{me?.name}</span>
            <button type="button" onClick={signOut}><Icon name="logout" /> Sign out</button>
          </div>
        </header>
        <div className="adm-body">{children}</div>
      </div>
    </div>
  );
}
