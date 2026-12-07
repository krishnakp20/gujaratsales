"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cartApi } from "@/lib/cart";

export default function CartLink() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const on = (e) => setCount(e.detail.count);
    window.addEventListener("gs-cart", on);
    cartApi("/cart").catch(() => {});
    return () => window.removeEventListener("gs-cart", on);
  }, []);
  return (
    <Link href="/cart" className="cart-link" aria-label={`Cart, ${count} items`}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.7a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2" /><circle cx="9.5" cy="20" r="1.4" /><circle cx="17.5" cy="20" r="1.4" /></svg>
      <span className="cart-text">Cart</span>
      {count > 0 && <b className="cart-count">{count > 99 ? "99+" : count}</b>}
    </Link>
  );
}
