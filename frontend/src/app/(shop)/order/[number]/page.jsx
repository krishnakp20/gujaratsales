import Link from "next/link";
import { notFound } from "next/navigation";
import { api, rupees } from "@/lib/api";
import { SITE, whatsappLink } from "@/lib/site";
import Icon from "@/components/Icon";

export const metadata = { title: "Order placed", robots: { index: false } };

export default async function OrderPlaced({ params, searchParams }) {
  const { number } = await params;
  const { key } = await searchParams;
  if (!key) notFound();
  const o = await api(`/api/orders/${encodeURIComponent(number)}?key=${encodeURIComponent(key)}`);
  if (!o) notFound();
  const when = new Date(o.created_at).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

  return (
    <div className="wrap section narrow">
      <div className="done">
        <div className="done-tick"><Icon name="check" /></div>
        <h1>Thank you, your order is placed</h1>
        <p className="muted">Order number <b className="ink">{o.number}</b> · {when}</p>
        <p>We will call you on <b>{o.phone}</b> to confirm, then pack and send it.
          {o.payment_method === "cod" && <> Please keep <b>{rupees(o.total)}</b> ready to pay on delivery.</>}</p>
      </div>

      <div className="done-grid">
        <section className="co-box">
          <h2>Items</h2>
          <ul className="sum-items">
            {o.items.map((i, n) => (
              <li key={n}><span>{i.product_name} <small>{i.option} × {i.quantity}</small></span><b>{rupees(i.line_total)}</b></li>
            ))}
          </ul>
          <dl className="sum-dl">
            <dt>Items</dt><dd>{rupees(o.subtotal)}</dd>
            <dt>Delivery</dt><dd>{Number(o.shipping_charge) > 0 ? rupees(o.shipping_charge) : "Free"}</dd>
            <dt className="tot">Total</dt><dd className="tot">{rupees(o.total)}</dd>
          </dl>
        </section>
        <section className="co-box">
          <h2>Delivery to</h2>
          <p className="addr"><b>{o.name}</b><br />{o.address}<br />{o.phone}{o.email && <><br />{o.email}</>}</p>
          <h2>Payment</h2>
          <p className="addr">{o.payment_method === "cod" ? "Cash on delivery" : o.payment_method}</p>
        </section>
      </div>

      <div className="done-btns">
        <Link href="/products" className="btn">Continue shopping</Link>
        <a className="btn btn-line" href={whatsappLink(`Hello, I placed order ${o.number}.`)} target="_blank" rel="noopener">Questions? WhatsApp us</a>
      </div>
      <p className="muted small center">Keep this page or note the order number. For help call {SITE.phone}.</p>
    </div>
  );
}
