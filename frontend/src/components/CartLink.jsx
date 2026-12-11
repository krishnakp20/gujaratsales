"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cartApi } from "@/lib/cart";
import Icon from "@/components/Icon";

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
      <Icon name="cart" />
      <span className="cart-text">Cart</span>
      {count > 0 && <b key={count} className="cart-count">{count > 99 ? "99+" : count}</b>}
    </Link>
  );
}
