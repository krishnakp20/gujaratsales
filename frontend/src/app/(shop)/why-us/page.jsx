import Link from "next/link";
import PageBanner from "@/components/PageBanner";
import Socials from "@/components/Socials";
import Icon from "@/components/Icon";
import { SITE, whatsappLink } from "@/lib/site";

// About us > Why us. The company story is on /about. Content from the "Why Us?" part of the Gujarat Sales IndiaMART profile
// (the old gujaratsales.com had no Why us page).
export const metadata = {
  title: "Why us",
  description: "Gujarat Sales, Surat: maker of glitter powder, epoxy resins and hardeners since 2006. Fair prices, quality products and on-time delivery.",
};

const REASONS = [
  ["tag", "Reasonable pricing", "Fair, factory-direct prices for artists, makers and shops."],
  ["star", "Qualitative product range", "Glitter powder, epoxy resins, hardeners, flooring and tile grout."],
  ["users", "Customer-centric approach", "We listen to what you need and help you pick the right product."],
  ["network", "Large distribution network", "We supply customers and dealers across India."],
  ["cap", "Experienced professionals", "A skilled team guided by years of work in resins."],
  ["wallet", "Easy payment modes", "Pay by UPI or cash on delivery for online orders, and easy options for bulk buyers."],
  ["truck", "On-time delivery", "Orders are packed with care and sent on time."],
];

export default function WhyUs() {
  return (
    <>
      <PageBanner crumbs={[["Home", "/"], ["About us", "/about"], ["Why us"]]} title="Why choose Gujarat Sales?"
        sub="Quality resin and glitter from Surat since 2006, at prices that make sense." />

      <section className="wrap section why-reasons">
        <div className="sec-center reveal">
          <span className="eyebrow">Why us</span>
          <h2>What makes us different</h2>
          <p>These are the reasons our customers keep coming back.</p>
        </div>
        <div className="why-grid">
          {REASONS.map(([ic, t, d], i) => (
            <div key={t} className="why-card reveal" style={{ "--rd": `${(i % 4) * 80}ms` }}>
              <span className="point-ic"><Icon name={ic} /></span>
              <b>{t}</b>
              <p>{d}</p>
            </div>
          ))}
          <Link href="/products" className="why-card why-go reveal" style={{ "--rd": "240ms" }}>
            <b>See it for yourself</b>
            <p>Browse our resin, hardeners and glitter, and order with cash on delivery.</p>
            <span>Shop now <Icon name="arrow" /></span>
          </Link>
        </div>
      </section>

      <section className="wrap section">
        <div className="owner reveal">
          <div className="owner-photo"><img src="/home/owner-480.webp" alt={SITE.owner} width="480" height="402" loading="lazy" decoding="async" /></div>
          <div className="owner-info">
            <span className="eyebrow light">Meet the owner</span>
            <h2>{SITE.owner}</h2>
            <dl>
              <dt>Address</dt><dd><a href={SITE.map} target="_blank" rel="noopener" className="addr-link">{SITE.address}</a></dd>
              <dt>Phone</dt><dd><a href={SITE.phoneLink}>{SITE.phone}</a></dd>
              <dt>Email</dt><dd><a href={`mailto:${SITE.email}`}>{SITE.email}</a></dd>
              <dt>Follow us</dt><dd><Socials className="on-dark" /></dd>
            </dl>
          </div>
          <div className="owner-cta">
            <p>Have a question or a bulk order? Talk to us directly.</p>
            <a href={whatsappLink("Hello Gujarat Sales!")} className="btn btn-white" target="_blank" rel="noopener">WhatsApp us</a>
            <a href={SITE.phoneLink} className="btn btn-ghost">Call now</a>
          </div>
        </div>
      </section>
    </>
  );
}
