import Link from "next/link";
import PageBanner from "@/components/PageBanner";
import Socials from "@/components/Socials";
import { SITE, whatsappLink } from "@/lib/site";

// Content from the "About" and "Why Us?" parts of the Gujarat Sales IndiaMART profile
// (the old gujaratsales.com had no Why us page).
export const metadata = {
  title: "Why us",
  description: "Gujarat Sales, Surat: maker of glitter powder, epoxy resins and hardeners since 2006. Fair prices, quality products and on-time delivery.",
};

const FACTS = [
  ["2006", "Started in Surat"],
  ["Mr. Rajesh Pandey", "Owner and guide"],
  ["GS · Bond Tite", "Our brands"],
  ["GST registered", SITE.gst],
];

const ICON = {
  price: "M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8ZM7.5 7.5h.01",
  quality: "M12 2 15 8.5l7 .9-5.1 4.8 1.3 6.9L12 17.8 5.8 21.1l1.3-6.9L2 9.4l7-.9L12 2Z",
  people: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  network: "M12 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM5 15a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm14 0a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM12 9v3m0 0-5.5 3.5M12 12l5.5 3.5",
  expert: "M22 10 12 5 2 10l10 5 10-5ZM6 12v5c3 2 9 2 12 0v-5",
  pay: "M3 7h18v12H3zM3 11h18M7 15h3",
  truck: "M2 6h12v10H2zM14 10h4l4 4v2h-8M6 19a2 2 0 1 1 0-.01M18 19a2 2 0 1 1 0-.01",
};

const REASONS = [
  ["price", "Reasonable pricing", "Fair, factory-direct prices for artists, makers and shops."],
  ["quality", "Qualitative product range", "Glitter powder, epoxy resins, hardeners, flooring and tile grout."],
  ["people", "Customer-centric approach", "We listen to what you need and help you pick the right product."],
  ["network", "Large distribution network", "We supply customers and dealers across India."],
  ["expert", "Experienced professionals", "A skilled team guided by years of work in resins."],
  ["pay", "Easy payment modes", "Cash on delivery for online orders, and easy options for bulk buyers."],
  ["truck", "On-time delivery", "Orders are packed with care and sent on time."],
];

const Svg = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export default function WhyUs() {
  return (
    <>
      <PageBanner crumbs={[["Home", "/"], ["Why us"]]} title="Why choose Gujarat Sales?"
        sub="Quality resin and glitter from Surat since 2006, at prices that make sense." />

      <section className="wrap section why-about">
        <div className="why-text reveal">
          <span className="eyebrow">About us</span>
          <h2>A Surat maker you can trust</h2>
          <p>
            Established in 2006 in Surat, Gujarat, <b>Gujarat Sales</b> makes and supplies an excellent quality
            range of glitter powder, epoxy resins, epoxy hardeners and more.
          </p>
          <p>
            Under the guidance of <b>Mr. Rajesh Pandey</b>, who has deep knowledge and experience in this field,
            we have been able to satisfy our customers again and again. Our customers value us for excellent
            quality products, and with our team's support we meet their different needs quickly and well.
          </p>
          <div className="why-btns">
            <Link href="/products" className="btn btn-glow">Explore products</Link>
            <a href={whatsappLink("Hello Gujarat Sales, I want to know more about your products.")} className="btn btn-line" target="_blank" rel="noopener">Talk to us</a>
          </div>
        </div>
        <div className="why-facts">
          {FACTS.map(([b, s], i) => (
            <div key={s} className="why-fact reveal" style={{ "--rd": `${i * 80}ms` }}>
              <b>{b}</b><span>{s}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap section why-reasons">
        <div className="sec-center reveal">
          <span className="eyebrow">Why us</span>
          <h2>What makes us different</h2>
          <p>These are the reasons our customers keep coming back.</p>
        </div>
        <div className="why-grid">
          {REASONS.map(([ic, t, d], i) => (
            <div key={t} className="why-card reveal" style={{ "--rd": `${(i % 4) * 80}ms` }}>
              <span className="point-ic"><Svg d={ICON[ic]} /></span>
              <b>{t}</b>
              <p>{d}</p>
            </div>
          ))}
          <Link href="/products" className="why-card why-go reveal" style={{ "--rd": "240ms" }}>
            <b>See it for yourself</b>
            <p>Browse our resin, hardeners and glitter, and order with cash on delivery.</p>
            <span>Shop now →</span>
          </Link>
        </div>
      </section>

      <section className="wrap section">
        <div className="owner reveal">
          <div className="owner-photo"><img src="/home/owner.webp" alt={SITE.owner} width="1880" height="1576" loading="lazy" /></div>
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
