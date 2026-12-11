"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { rupees } from "@/lib/api";
import { cartApi } from "@/lib/cart";
import { artFor } from "@/lib/site";
import Icon from "@/components/Icon";

export function Summary({ cart, children }) {
  const short = Number(cart.free_shipping_above) - Number(cart.subtotal);
  return (
    <aside className="sum">
      <h2>Order summary</h2>
      <dl>
        <dt>Items ({cart.count})</dt><dd>{rupees(cart.subtotal)}</dd>
        <dt>Delivery</dt><dd>{Number(cart.shipping_charge) > 0 ? rupees(cart.shipping_charge) : <span className="free">Free</span>}</dd>
        <dt className="tot">Total</dt><dd className="tot">{rupees(cart.total)}</dd>
      </dl>
      <div className="muted small">Prices include GST.</div>
      {Number(cart.savings) > 0 && <div className="save">You save {rupees(cart.savings)} on MRP</div>}
      {Number(cart.shipping_charge) > 0 && short > 0 && Number(cart.free_shipping_above) > 0 &&
        <div className="hint">Add {rupees(short)} more for free delivery.</div>}
      {children}
      <div className="sum-safe"><Icon name="shield" /> We call to confirm every order before sending.</div>
    </aside>
  );
}

export default function CartView() {
  const [cart, setCart] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(null);

  useEffect(() => { cartApi("/cart").then(setCart).catch((e) => setErr(e.message)); }, []);

  async function change(id, quantity) {
    setBusy(id); setErr("");
    try {
      setCart(await cartApi(`/cart/items/${id}`, quantity === 0 ? { method: "DELETE" } : { method: "PATCH", body: { quantity } }));
    } catch (e) { setErr(e.message); }
    finally { setBusy(null); }
  }

  if (!cart) return err ? <div className="form-err">{err}</div> : (
    <div className="cart-grid" aria-busy="true">
      <div className="lines">{[0, 1].map((n) => <div key={n} className="line"><span className="skel sq" /><span><span className="skel" style={{ width: "60%" }} /><span className="skel" style={{ width: "30%" }} /></span></div>)}</div>
      <div className="sum"><span className="skel" style={{ width: "50%", height: 20 }} /><span className="skel" /><span className="skel" /><span className="skel" style={{ height: 46, marginTop: 16 }} /></div>
    </div>
  );

  if (cart.items.length === 0) {
    return (
      <div className="empty">
        <span className="empty-ic"><Icon name="cart" /></span>
        <h2>Your cart is empty</h2>
        <p className="muted">Pick a resin or glitter to get started.</p>
        <Link href="/products" className="btn">Browse products</Link>
      </div>
    );
  }

  return (
    <div className="cart-grid">
      <div>
        {err && <div className="form-err">{err}</div>}
        <ul className="lines">
          {cart.items.map((i) => (
            <li key={i.variant_id} className={`line${i.ok ? "" : " bad"}`}>
              <Link href={`/products/${i.slug}`} className="line-img" style={i.image_url ? undefined : { background: artFor(i.category_slug) }}>
                {i.image_url && <img src={i.image_url} alt="" />}
              </Link>
              <div className="line-info">
                <Link href={`/products/${i.slug}`} className="line-name">{i.product_name}</Link>
                <div className="muted small">{i.option}</div>
                <div className="price">
                  <b>{rupees(i.price)}</b>
                  {Number(i.mrp) > Number(i.price) && <s>{rupees(i.mrp)}</s>}
                </div>
                {i.note && <div className="line-note">{i.note}</div>}
              </div>
              <div className="line-right">
                <div className="qty sm">
                  <button type="button" aria-label="Less" disabled={busy === i.variant_id || i.quantity <= 1}
                    onClick={() => change(i.variant_id, i.quantity - 1)}>−</button>
                  <span>{i.quantity}</span>
                  <button type="button" aria-label="More" disabled={busy === i.variant_id || i.quantity >= i.max_quantity}
                    onClick={() => change(i.variant_id, i.quantity + 1)}>+</button>
                </div>
                <b className="line-total">{rupees(i.line_total)}</b>
                <button type="button" className="line-x" disabled={busy === i.variant_id} onClick={() => change(i.variant_id, 0)}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/products" className="back-link"><Icon name="back" /> Continue shopping</Link>
      </div>

      <Summary cart={cart}>
        {cart.can_checkout
          ? <Link href="/checkout" className="btn btn-full">Checkout <Icon name="arrow" /></Link>
          : <button className="btn btn-full" disabled>Checkout</button>}
        {!cart.can_checkout && <div className="hint">Please fix the items marked in red first.</div>}
      </Summary>
    </div>
  );
}
