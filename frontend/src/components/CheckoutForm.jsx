"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { rupees } from "@/lib/api";
import { cartApi } from "@/lib/cart";
import { Summary } from "@/components/CartView";
import Icon from "@/components/Icon";

const SAVED = "gs_checkout";
const EMPTY = { name: "", phone: "", email: "", line1: "", line2: "", city: "", state: "Gujarat", pincode: "", gstin: "", note: "" };

export default function CheckoutForm() {
  const router = useRouter();
  const [cart, setCart] = useState(null);
  const [opts, setOpts] = useState(null);
  const [f, setF] = useState(EMPTY);
  const [showGst, setShowGst] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [pay, setPay] = useState("");

  useEffect(() => {
    cartApi("/cart").then(setCart).catch((e) => setErr(e.message));
    cartApi("/checkout/options").then(setOpts).catch(() => {});
    // Fill in the details from this browser's last order.
    try {
      const s = JSON.parse(localStorage.getItem(SAVED));
      if (s) { setF((x) => ({ ...x, ...s, note: "" })); if (s.gstin) setShowGst(true); }
    } catch { /* nothing saved */ }
  }, []);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function place(e) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const o = await cartApi("/checkout", { method: "POST", body: { ...f, gstin: showGst ? f.gstin : "", payment_method: method } });
      const { note, ...keep } = f;
      localStorage.setItem(SAVED, JSON.stringify({ ...keep, gstin: showGst ? f.gstin : "" }));
      window.dispatchEvent(new CustomEvent("gs-cart", { detail: { count: 0 } }));
      router.replace(`/order/${o.number}?key=${encodeURIComponent(o.key)}`);
    } catch (ex) {
      setErr(ex.message);
      cartApi("/cart").then(setCart).catch(() => {});
      setBusy(false);
    }
  }

  if (!cart) return err ? <div className="form-err">{err}</div> : (
    <div className="cart-grid" aria-busy="true">
      <div>{[0, 1, 2].map((n) => <div key={n} className="co-box"><span className="skel" style={{ width: "35%", height: 20 }} /><span className="skel" style={{ height: 42 }} /><span className="skel" style={{ height: 42 }} /></div>)}</div>
      <div className="sum"><span className="skel" style={{ width: "50%", height: 20 }} /><span className="skel" /><span className="skel" /></div>
    </div>
  );
  if (cart.items.length === 0) {
    return (
      <div className="empty">
        <span className="empty-ic"><Icon name="cart" /></span>
        <h2>Your cart is empty</h2>
        <Link href="/products" className="btn">Browse products</Link>
      </div>
    );
  }
  const methods = opts ? opts.payment_methods : ["cod"];
  // Default to the first way on offer; keep the customer's pick if it is still on offer.
  const method = methods.includes(pay) ? pay : methods[0] || "";

  return (
    <form className="cart-grid" onSubmit={place}>
      <div className="co">
        {err && <div className="form-err">{err}</div>}
        <section className="co-box">
          <h2><span>1</span> Contact</h2>
          <div className="fr">
            <label>Full name *<input value={f.name} onChange={set("name")} required minLength={2} autoComplete="name" /></label>
            <label>Mobile number *<input value={f.phone} onChange={set("phone")} required inputMode="tel" autoComplete="tel"
              pattern="[+0-9 \-]{10,16}" title="10-digit mobile number" placeholder="10-digit mobile" /></label>
          </div>
          <label>Email <small>(for the order confirmation)</small><input type="email" value={f.email} onChange={set("email")} autoComplete="email" /></label>
        </section>

        <section className="co-box">
          <h2><span>2</span> Delivery address</h2>
          <label>House / flat, building, street *<input value={f.line1} onChange={set("line1")} required minLength={3} autoComplete="address-line1" /></label>
          <label>Area, landmark<input value={f.line2} onChange={set("line2")} autoComplete="address-line2" /></label>
          <div className="fr three">
            <label>City *<input value={f.city} onChange={set("city")} required autoComplete="address-level2" /></label>
            <label>State *
              <select value={f.state} onChange={set("state")} required autoComplete="address-level1">
                {(opts?.states || [f.state]).map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label>Pincode *<input value={f.pincode} onChange={set("pincode")} required inputMode="numeric" pattern="[1-9][0-9]{5}"
              title="6-digit pincode" maxLength={6} autoComplete="postal-code" /></label>
          </div>
          <label className="check"><input type="checkbox" checked={showGst} onChange={(e) => setShowGst(e.target.checked)} /> I want a GST invoice for my business</label>
          {showGst && <label>GST number<input value={f.gstin} onChange={set("gstin")} maxLength={15} placeholder="e.g. 24ABCDE1234F1Z5"
            style={{ textTransform: "uppercase" }} /></label>}
          <label>Note for us <small>(optional)</small><textarea rows={2} value={f.note} onChange={set("note")} maxLength={1000} /></label>
        </section>

        <section className="co-box">
          <h2><span>3</span> Payment</h2>
          {methods.includes("upi") && (
            <label className={`pay${method === "upi" ? " on" : ""}`}>
              <input type="radio" name="pay" value="upi" checked={method === "upi"} onChange={() => setPay("upi")} />
              <div><b>Pay by UPI</b><div className="muted small">After you place the order, scan the QR or open your UPI app (Google Pay, PhonePe, Paytm and others) to pay {rupees(cart.total)}, then enter the UTR number.</div></div>
            </label>
          )}
          {methods.includes("cod") && (
            <label className={`pay${method === "cod" ? " on" : ""}`}>
              <input type="radio" name="pay" value="cod" checked={method === "cod"} onChange={() => setPay("cod")} />
              <div><b>Cash on delivery</b><div className="muted small">Pay {rupees(cart.total)} in cash or UPI when the parcel arrives.</div></div>
            </label>
          )}
          {!method && <div className="form-err">Ordering online is paused. Please order on WhatsApp.</div>}
        </section>
      </div>

      <Summary cart={cart}>
        <ul className="sum-items">
          {cart.items.map((i) => (
            <li key={i.variant_id}><span>{i.product_name} <small>{i.option} × {i.quantity}</small></span><b>{rupees(i.line_total)}</b></li>
          ))}
        </ul>
        <button className="btn btn-full" disabled={busy || !method || !cart.can_checkout}>{busy ? <><span className="spin" /> Placing order…</> : <><Icon name="lock" /> Place order · {rupees(cart.total)}</>}</button>
        {!cart.can_checkout && <div className="hint">Some items need attention. <Link href="/cart">Go back to the cart</Link>.</div>}
        <Link href="/cart" className="back-link"><Icon name="back" /> Back to cart</Link>
      </Summary>
    </form>
  );
}
