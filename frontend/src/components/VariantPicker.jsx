"use client";

import Link from "next/link";
import { useState } from "react";
import { rupees } from "@/lib/api";
import { cartApi } from "@/lib/cart";
import { whatsappLink } from "@/lib/site";
import Icon from "@/components/Icon";

function label(v) {
  return [v.size, v.colour].filter(Boolean).join(" · ") || v.sku;
}

export default function VariantPicker({ productName, variants }) {
  const first = variants.find((v) => v.in_stock) || variants[0];
  const [sel, setSel] = useState(first?.id);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState("");
  const [err, setErr] = useState("");
  const v = variants.find((x) => x.id === sel) || first;
  if (!v) return <p className="muted">Not available right now.</p>;

  const off = Number(v.mrp) > Number(v.price) ? Math.round((1 - v.price / v.mrp) * 100) : 0;
  async function add() {
    setBusy(true); setErr(""); setAdded("");
    try {
      await cartApi("/cart/items", { method: "POST", body: { variant_id: v.id, quantity: qty } });
      setAdded(`${qty} × ${label(v)} added to your cart.`);
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  }
  const pick = (id) => { setSel(id); setAdded(""); setErr(""); };

  const msg = `Hello, I want to order ${productName} (${label(v)}), quantity ${qty}.`;

  return (
    <div className="buy">
      <div className="buy-price">
        <b>{rupees(v.price)}</b>
        {off > 0 && <><s>MRP {rupees(v.mrp)}</s><em>{off}% OFF</em></>}
      </div>
      <div className="muted small">Inclusive of all taxes</div>

      <div className="opt-title">Choose {variants.some((x) => x.colour) ? "option" : "pack size"}</div>
      <div className="opts">
        {variants.map((x) => (
          <button key={x.id} type="button" onClick={() => pick(x.id)}
            className={`opt${x.id === v.id ? " on" : ""}${x.in_stock ? "" : " out"}`}>
            <span>{label(x)}</span>
            <small>{x.in_stock ? rupees(x.price) : "Out of stock"}</small>
          </button>
        ))}
      </div>

      <div className="buy-row">
        <div className="qty">
          <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Less">−</button>
          <span>{qty}</span>
          <button type="button" onClick={() => setQty(qty + 1)} aria-label="More">+</button>
        </div>
        <button type="button" className="btn btn-big" disabled={busy || !v.in_stock} onClick={add}>
          {busy ? <><span className="spin" /> Adding…</> : v.in_stock ? <><Icon name="cart" /> Add to cart</> : "Out of stock"}
        </button>
      </div>
      {added && <div className="added"><span><Icon name="check" /> {added}</span><Link href="/cart" className="btn btn-sm">View cart</Link></div>}
      {err && <div className="form-err">{err}</div>}
      <a className="btn btn-wa" href={whatsappLink(msg)} target="_blank" rel="noopener">Order on WhatsApp</a>
      <div className={`stock${v.in_stock ? "" : " no"}`}><i />{v.in_stock ? "In stock, ready to ship" : "Out of stock"}</div>
    </div>
  );
}
