"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { artFor, categoryPhoto } from "@/lib/site";

// Top menu: Home, Products, Category (drop-down with every category), Why us, Contact.
export default function MainNav({ categories = [] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const timer = useRef(null);

  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);

  // Open on mouse-over for desktop, with a short delay before closing.
  const enter = () => { clearTimeout(timer.current); if (matchMedia("(hover: hover)").matches) setOpen(true); };
  const leave = () => { timer.current = setTimeout(() => setOpen(false), 180); };
  const on = (href) => (href === "/" ? path === "/" : path.startsWith(href)) ? "on" : "";

  return (
    <div className="mnav" ref={box} onMouseLeave={leave}>
      <nav className="nav">
        <Link href="/" className={on("/")}>Home</Link>
        <Link href="/products" className={on("/products")}>Products</Link>
        <button type="button" className={`nav-cat${open ? " open" : ""}`} aria-expanded={open}
          onClick={() => setOpen(!open)} onMouseEnter={enter}>
          Category
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
        <Link href="/why-us" className={on("/why-us")}>Why us</Link>
        <Link href="/#contact">Contact</Link>
      </nav>

      <div className={`mega${open ? " open" : ""}`} onMouseEnter={enter} role="menu">
        <div className="mega-grid">
          {categories.map((c, i) => {
            const ph = categoryPhoto(c);
            return (
              <Link key={c.id} href={`/products?category=${c.slug}`} className="mega-item" role="menuitem" style={{ "--i": i }}>
                <span className="mega-img" style={ph ? undefined : { background: artFor(c.slug) }}>
                  {ph && <img src={ph} alt="" loading="lazy" />}
                </span>
                <span className="mega-text">
                  <b>{c.name}</b>
                  <small>{c.description || `${c.product_count} ${c.product_count === 1 ? "product" : "products"}`}</small>
                </span>
                <span className="mega-count">{c.product_count}</span>
              </Link>
            );
          })}
        </div>
        <Link href="/products" className="mega-all">See all products <span>→</span></Link>
      </div>
    </div>
  );
}
