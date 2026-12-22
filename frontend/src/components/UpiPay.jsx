"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { rupees } from "@/lib/api";
import Icon from "@/components/Icon";

// Pay by UPI on the order page: QR for this order, the UPI ID to copy, a
// button that opens the UPI app on phones, then the form for the UTR and an
// optional screenshot. The admin checks the payment by hand; nothing here marks
// the order paid. The QR comes from our own backend (no outside QR service).

const MAX_SIDE = 1400; // screenshots are made smaller in the browser before upload

async function shrink(file) {
  if (!file.type.startsWith("image/")) throw new Error("Please choose a picture (screenshot).");
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) throw new Error("This picture could not be read. Please choose a JPG or PNG screenshot.");
  const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.8));
}

export default function UpiPay({ number, viewKey, total, upi, paymentStatus }) {
  const router = useRouter();
  const [utr, setUtr] = useState("");
  const [file, setFile] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  if (paymentStatus === "paid") {
    return <div className="upi-state ok"><Icon name="check" /><div><b>Payment received</b><span>Thank you. We have checked your UPI payment.</span></div></div>;
  }
  if (paymentStatus === "to_check") {
    return (
      <div className="upi-state wait"><Icon name="clock" />
        <div><b>We are checking your payment</b>
          <span>UTR <b className="mono">{upi.utr}</b> received. We will confirm once it shows in our bank account, usually within a few hours.</span></div>
      </div>
    );
  }
  if (!upi.can_send) return null;
  if (!upi.qr) {
    return <div className="hint">UPI payment is not open right now. Please call or WhatsApp us to pay for this order.</div>;
  }

  async function copy() {
    try { await navigator.clipboard.writeText(upi.upi_id); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { setErr("Could not copy. Please select the UPI ID and copy it."); }
  }

  async function send(e) {
    e.preventDefault();
    const ref = utr.replace(/\s/g, "");
    if (!/^\d{12}$/.test(ref)) { setErr("The UTR is a 12-digit number. You find it in your UPI app under this payment."); return; }
    setErr(""); setBusy(true);
    try {
      const fd = new FormData();
      fd.append("key", viewKey);
      fd.append("utr", ref);
      if (file) fd.append("proof", await shrink(file), "screenshot.jpg");
      const res = await fetch(`/api/orders/${encodeURIComponent(number)}/upi`, { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Please check the details and try again.");
      router.refresh();
    } catch (ex) {
      setErr(ex.message);
      setBusy(false);
    }
  }

  return (
    <section className="upi">
      <div className="upi-head">
        <h2>Pay {rupees(total)} by UPI</h2>
        <p className="muted small">Scan with any UPI app. The amount and order number are filled in for you.</p>
      </div>
      {upi.note && <div className="form-err"><Icon name="alert" /> <span>{upi.note}</span></div>}
      <div className="upi-grid">
        <div className="upi-qr" role="img" aria-label={`UPI QR code to pay ${rupees(total)} to ${upi.name}`}
          dangerouslySetInnerHTML={{ __html: upi.qr }} />
        <div className="upi-info">
          <dl className="sum-dl">
            <dt>Pay to</dt><dd>{upi.name}</dd>
            <dt>UPI ID</dt><dd className="upi-id"><span className="mono">{upi.upi_id}</span>
              <button type="button" className="link" onClick={copy}>{copied ? "Copied" : "Copy"}</button></dd>
            <dt>Amount</dt><dd><b>{rupees(total)}</b></dd>
            <dt>Note</dt><dd>Order {number}</dd>
          </dl>
          <a className="btn btn-full upi-app" href={upi.link}>Pay in UPI app <Icon name="arrow" /></a>
        </div>
      </div>

      <form className="upi-form co" onSubmit={send} noValidate>
        <h3>After paying, send us the UTR</h3>
        <p className="muted small">The UTR (UPI reference number) is the 12-digit number shown in your UPI app for this payment.</p>
        <label>UTR number *
          <input value={utr} onChange={(e) => setUtr(e.target.value.replace(/[^\d ]/g, "").slice(0, 15))} inputMode="numeric"
            autoComplete="off" placeholder="12-digit number" required />
        </label>
        <label>Payment screenshot <small>(optional)</small>
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </label>
        {err && <div className="form-err"><Icon name="alert" /> <span>{err}</span></div>}
        <button className="btn" disabled={busy}>{busy ? <><span className="spin" /> Sending…</> : "Send payment details"}</button>
        <p className="muted small">You can also come back to this page later to send it. Keep the link, or note your order number.</p>
      </form>
    </section>
  );
}
