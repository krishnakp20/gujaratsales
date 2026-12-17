import Link from "next/link";
import { api } from "@/lib/api";
import { HERO_PHOTOS, SITE, artFor, categoryPhoto, sizedSet, whatsappLink } from "@/lib/site";
import ProductCard from "@/components/ProductCard";
import Socials from "@/components/Socials";
import Icon from "@/components/Icon";

const POINTS = [
  ["factory", "Direct from manufacturer", "Made in our Surat unit, no middlemen."],
  ["network", "Large distribution network", "For artists, makers and shops."],
  ["wallet", "Easy payment modes", "Cash on delivery, online payment soon."],
  ["truck", "On-time delivery", "Packed with care, sent on time."],
];
const STEPS = [
  ["Pick your products", "Choose resin packs, glitter and colours, and add them to your cart."],
  ["Place the order", "Enter your address. Pay cash when the parcel arrives."],
  ["We pack and send", "We call to confirm, pack it safely and send it to your door."],
];
const TRUST = ["Since 2006", "Made in Surat", "Cash on delivery", "GST invoice"];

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
                <img src={ph.src} srcSet={sizedSet(ph.src)} sizes="(max-width: 560px) 60px, (max-width: 960px) 84px, 150px" alt={ph.alt}
                  loading={i === 3 ? "eager" : "lazy"} fetchPriority={i === 3 ? "high" : "low"} decoding="async" />
                <span className="pill-cap"><b>{ph.label}</b><small>Shop now →</small></span>
              </span>
            </Link>
          ))}
        </div>
        <div className="hero-btns">
          <Link href="/products" className="btn btn-big-pill btn-glow">Explore products <Icon name="arrow" /></Link>
          <a href={whatsappLink("Hello Gujarat Sales!")} className="btn btn-line btn-big-pill" target="_blank" rel="noopener">Contact on WhatsApp</a>
        </div>
        <ul className="hero-trust">
          {TRUST.map((t) => <li key={t}><Icon name="check" />{t}</li>)}
        </ul>
      </section>

      <section className="wrap points">
        {POINTS.map(([ic, t, d], i) => (
          <div key={t} className="point reveal" style={{ "--rd": `${i * 80}ms` }}>
            <span className="point-ic"><Icon name={ic} /></span>
            <div><b>{t}</b><span>{d}</span></div>
          </div>
        ))}
      </section>

      <section className="wrap section">
        <div className="sec-title reveal">
          <span className="eyebrow">Categories</span>
          <h2>Shop by category</h2>
          <Link href="/products" className="sec-link">View all products <Icon name="arrow" /></Link>
        </div>
        <div className="cats">
          {categories.map((c, i) => {
            const ph = categoryPhoto(c);
            return (
              <Link key={c.id} href={`/products?category=${c.slug}`} className="cat reveal" style={{ "--rd": `${i * 90}ms`, ...(ph ? {} : { background: artFor(c.slug) }) }}>
                {ph && <img src={ph} srcSet={sizedSet(ph, [400, 600, 800])} sizes="(max-width: 560px) 100vw, 400px" alt="" loading="lazy" decoding="async" />}
                <div className="cat-in">
                  <span className="cat-count">{c.product_count} {c.product_count === 1 ? "product" : "products"}</span>
                  <b>{c.name}</b>
                  {c.description && <small>{c.description}</small>}
                  <span className="cat-go">Shop now <Icon name="arrow" /></span>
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
          <Link href="/products" className="sec-link">View all products <Icon name="arrow" /></Link>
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
            <p>No sign-up needed. We confirm every order by phone.</p>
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
          <div className="owner-photo"><img src="/home/owner-480.webp" alt={SITE.owner} width="480" height="402" loading="lazy" decoding="async" /></div>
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
