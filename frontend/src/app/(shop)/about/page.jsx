import Link from "next/link";
import PageBanner from "@/components/PageBanner";
import Socials from "@/components/Socials";
import Icon from "@/components/Icon";
import { api } from "@/lib/api";
import { SITE, whatsappLink, artFor, categoryPhoto, sizedSet } from "@/lib/site";

// About us: the company story (from the Gujarat Sales IndiaMART profile), what we make,
// a few gallery photos and the owner. Menu: About us > About / Why us / Gallery.
export const metadata = {
  title: "About us",
  description: "Gujarat Sales, Surat: maker of glitter powder, epoxy resins and hardeners since 2006, guided by Mr. Rajesh Pandey.",
};

const FACTS = [
  ["2006", "Started in Surat"],
  ["Mr. Rajesh Pandey", "Owner and guide"],
  ["GS · Bond Tite", "Our brands"],
  ["GST registered", SITE.gst],
];

export default async function About() {
  const [categories, photos] = await Promise.all([
    api("/api/categories").catch(() => []),
    api("/api/gallery").catch(() => []),
  ]);
  const few = (photos || []).slice(0, 6);

  return (
    <>
      <PageBanner crumbs={[["Home", "/"], ["About us"]]} title="About Gujarat Sales"
        sub="Quality resin and glitter, made in Surat since 2006." />

      <section className="wrap section why-about">
        <div className="why-text reveal">
          <span className="eyebrow">Our story</span>
          <h2>A Surat maker you can trust</h2>
          <p>
            Established in 2006 in Surat, Gujarat, <b>Gujarat Sales</b> makes and supplies an excellent quality
            range of glitter powder, epoxy resins, epoxy hardeners and more.
          </p>
          <p>
            Under the guidance of <b>Mr. Rajesh Pandey</b>, who has deep knowledge and experience in this field,
            we have been able to satisfy our customers again and again. Our customers value us for excellent
            quality products, and with our team&apos;s support we meet their different needs quickly and well.
          </p>
          <div className="why-btns">
            <Link href="/why-us" className="btn btn-glow">Why choose us <Icon name="arrow" /></Link>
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

      {categories.length > 0 && (
        <section className="wrap section">
          <div className="sec-title reveal">
            <span className="eyebrow">What we make</span>
            <h2>Our product range</h2>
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
      )}

      {few.length > 0 && (
        <section className="wrap section">
          <div className="sec-title reveal">
            <span className="eyebrow">Gallery</span>
            <h2>A look at our work</h2>
            <Link href="/gallery" className="sec-link">Open the gallery <Icon name="arrow" /></Link>
          </div>
          <div className="gal-strip">
            {few.map((p, i) => (
              <Link key={p.url + i} href="/gallery" className="gal-tile reveal" style={{ "--rd": `${i * 60}ms` }}>
                <img src={p.url} alt={p.caption || "Gujarat Sales"} loading="lazy" />
                {p.caption && <span>{p.caption}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}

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
