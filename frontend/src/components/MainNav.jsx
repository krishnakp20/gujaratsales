"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { artFor, categoryPhoto, sizedSet } from "@/lib/site";
import Icon from "@/components/Icon";

const ABOUT = [
  ["/about", "About", "Our story since 2006", "user"],
  ["/why-us", "Why us", "What makes us different", "star"],
  ["/gallery", "Gallery", "Photos of our products and work", "image"],
];

// Top menu: Home, Products, Category (drop-down with every category),
// About us (drop-down: About, Why us, Gallery), Contact.
export default function MainNav({ categories = [] }) {
  const path = usePathname();
  const [open, setOpen] = useState(null); // null, "cat" or "about"
  const box = useRef(null);
  const timer = useRef(null);

  useEffect(() => { setOpen(null); }, [path]);
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(null); };
    const esc = (e) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);

  // Open on mouse-over for desktop, with a short delay before closing.
  const enter = (which) => () => { clearTimeout(timer.current); if (matchMedia("(hover: hover)").matches) setOpen(which); };
  const leave = () => { timer.current = setTimeout(() => setOpen(null), 180); };
  const toggle = (which) => () => setOpen(open === which ? null : which);
  const inAbout = ABOUT.some(([href]) => path.startsWith(href));
  const on = (href) => (href === "/" ? path === "/" : path.startsWith(href)) ? "on" : "";

  return (
    <div className="mnav" ref={box} onMouseLeave={leave}>
      <nav className="nav">
        <Link href="/" className={on("/")}>Home</Link>
        <Link href="/products" className={on("/products")}>Products</Link>
        <button type="button" className={`nav-cat${open === "cat" ? " open" : ""}`} aria-expanded={open === "cat"}
          onClick={toggle("cat")} onMouseEnter={enter("cat")}>
          Category
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
        <span className="nav-sub">
          <button type="button" className={`nav-cat${open === "about" ? " open" : ""}${inAbout ? " on" : ""}`} aria-expanded={open === "about"}
            onClick={toggle("about")} onMouseEnter={enter("about")}>
            About us
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </button>
          <div className={`drop${open === "about" ? " open" : ""}`} onMouseEnter={enter("about")} role="menu">
            {ABOUT.map(([href, label, sub, ic], i) => (
              <Link key={href} href={href} className={`drop-item ${on(href)}`} role="menuitem" style={{ "--i": i }}>
                <span className="drop-ic"><Icon name={ic} /></span>
                <span><b>{label}</b><small>{sub}</small></span>
              </Link>
            ))}
          </div>
        </span>
        <Link href="/#contact">Contact</Link>
      </nav>

      <div className={`mega${open === "cat" ? " open" : ""}`} onMouseEnter={enter("cat")} role="menu">
        <div className="mega-grid">
          {categories.map((c, i) => {
            const ph = categoryPhoto(c);
            return (
              <Link key={c.id} href={`/products?category=${c.slug}`} className="mega-item" role="menuitem" style={{ "--i": i }}>
                <span className="mega-img" style={ph ? undefined : { background: artFor(c.slug) }}>
                  {ph && <img src={ph} srcSet={sizedSet(ph, [120, 240])} sizes="56px" alt="" loading="lazy" decoding="async" />}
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
