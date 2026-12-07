import Link from "next/link";
import { api } from "@/lib/api";
import { HERO_PHOTOS, SITE, artFor, categoryPhoto, whatsappLink } from "@/lib/site";
import ProductCard from "@/components/ProductCard";
import Socials from "@/components/Socials";

const ICON = {
  factory: "M3 21V10l6 4V10l6 4V6l6-3v18H3Zm4-4h2m4 0h2m4 0h0",
  network: "M12 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM5 15a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm14 0a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM12 9v3m0 0-5.5 3.5M12 12l5.5 3.5",
  pay: "M3 7h18v12H3zM3 11h18M7 15h3",
  truck: "M2 6h12v10H2zM14 10h4l4 4v2h-8M6 19a2 2 0 1 1 0-.01M18 19a2 2 0 1 1 0-.01",
};
const POINTS = [
  ["factory", "Direct from manufacturer", "Made in our Surat unit, no middlemen."],
  ["network", "Large distribution network", "For artists, makers and shops."],
  ["pay", "Easy payment modes", "Cash on delivery, online payment soon."],
  ["truck", "On-time delivery", "Packed with care, sent on time."],
];
const STEPS = [
  ["Pick your products", "Choose resin packs, glitter and colours, and add them to your cart."],
  ["Place the order", "Enter your address. Pay cash when the parcel arrives."],
  ["We pack and send", "We call to confirm, pack it safely and send it to your door."],
];
const Svg = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export default async function Home() {
  const [categories, featured] = await Promise.all([
    api("/api/categories"),
    api("/api/products?featured=true"),
  ]);
  return (
    <>
      <section className="hero">
        <div className="hero-glow" aria-hidden="true"><span /><span /><span /></div>
        <div className="hero-head wrap">
          <span className="hero-chip"><i /> Epoxy resin manufacturer · Surat</span>
          <h1>Welcome to <span className="grad shine">Gujarat Sales.</span></h1>
          <p>The most trusted and best resin manufacturer, now online.</p>
        </div>
        <div className="pills">
          {HERO_PHOTOS.map((ph, i) => (
            <Link key={i} href={ph.href} className={`pill pill-${i + 1}`} aria-label={ph.label}
              style={{ "--d": `${Math.abs(i - 3) * 110}ms`, "--f": `${-i * 0.9}s` }}>
              <span className="pill-in">
                <img src={ph.src} alt={ph.alt} loading={i === 3 ? "eager" : "lazy"} />
                <span className="pill-cap"><b>{ph.label}</b><small>Shop now →</small></span>
              </span>
            </Link>
          ))}
        </div>
        <div className="hero-btns">
          <Link href="/products" className="btn btn-big-pill btn-glow">Click here to explore products</Link>
          <a href={whatsappLink("Hello Gujarat Sales!")} className="btn btn-line btn-big-pill" target="_blank" rel="noopener">Contact on WhatsApp</a>
        </div>
      </section>

      <section className="wrap points">
        {POINTS.map(([ic, t, d], i) => (
          <div key={t} className="point reveal" style={{ "--rd": `${i * 80}ms` }}>
            <span className="point-ic"><Svg d={ICON[ic]} /></span>
            <div><b>{t}</b><span>{d}</span></div>
          </div>
        ))}
      </section>

      <section className="wrap section">
        <div className="sec-title reveal">
          <span className="eyebrow">Categories</span>
          <h2>Shop by category</h2>
          <Link href="/products" className="sec-link">View all products →</Link>
        </div>
        <div className="cats">
          {categories.map((c, i) => {
            const ph = categoryPhoto(c);
            return (
              <Link key={c.id} href={`/products?category=${c.slug}`} className="cat reveal" style={{ "--rd": `${i * 90}ms`, ...(ph ? {} : { background: artFor(c.slug) }) }}>
                {ph && <img src={ph} alt="" loading="lazy" />}
                <div className="cat-in">
                  <span className="cat-count">{c.product_count} {c.product_count === 1 ? "product" : "products"}</span>
                  <b>{c.name}</b>
                  {c.description && <small>{c.description}</small>}
                  <span className="cat-go">Shop now <i>→</i></span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="wrap section">
        <div className="sec-title reveal">
          <span className="eyebrow">Best sellers</span>
          <h2>Popular products</h2>
          <Link href="/products" className="sec-link">View all products →</Link>
        </div>
        <div className="grid">
          {featured.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
        </div>
      </section>

      <section className="wrap section">
        <div className="steps reveal">
          <div className="steps-head">
            <span className="eyebrow">How to order</span>
            <h2>Order in 3 easy steps</h2>
          </div>
          <ol>
            {STEPS.map(([t, d], i) => (
              <li key={t} className="reveal" style={{ "--rd": `${i * 120}ms` }}>
                <span className="step-no">{i + 1}</span>
                <b>{t}</b>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap section" id="contact">
        <div className="owner reveal">
          <div className="owner-photo"><img src="/home/owner.webp" alt={SITE.owner} width="1880" height="1576" loading="lazy" /></div>
          <div className="owner-info">
            <span className="eyebrow light">Owner</span>
            <h2>{SITE.owner}</h2>
            <dl>
              <dt>Address</dt><dd><a href={SITE.map} target="_blank" rel="noopener" className="addr-link">{SITE.address}</a></dd>
              <dt>Phone</dt><dd><a href={SITE.phoneLink}>{SITE.phone}</a></dd>
              <dt>Email</dt><dd><a href={`mailto:${SITE.email}`}>{SITE.email}</a></dd>
              <dt>GST No</dt><dd>{SITE.gst}</dd>
              <dt>Follow us</dt><dd><Socials className="on-dark" /></dd>
            </dl>
          </div>
          <div className="owner-cta">
            <p>Questions about a product? Talk to us directly.</p>
            <a href={whatsappLink("Hello Gujarat Sales, I have a question about your products.")} className="btn btn-white" target="_blank" rel="noopener">WhatsApp us</a>
            <a href={SITE.phoneLink} className="btn btn-ghost">Call now</a>
          </div>
        </div>
      </section>
    </>
  );
}
