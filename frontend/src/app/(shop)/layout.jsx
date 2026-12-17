import Link from "next/link";
import Logo from "@/components/Logo";
import CartLink from "@/components/CartLink";
import MainNav from "@/components/MainNav";
import Reveal from "@/components/Reveal";
import Socials from "@/components/Socials";
import Icon from "@/components/Icon";
import { api } from "@/lib/api";
import { POLICY_LINKS } from "@/lib/policies";
import { SITE, whatsappLink } from "@/lib/site";

export default async function ShopLayout({ children }) {
  const categories = (await api("/api/categories").catch(() => null)) || [];
  return (
    <>
      <div className="strip">
        <div className="wrap strip-in">
          <span className="strip-msg"><Icon name="sparkle" /> Resin manufacturer in Surat since 2006 · Cash on delivery across India</span>
          <span>
            <a href={SITE.phoneLink}><Icon name="phone" />{SITE.phone}</a>
            <a href={`mailto:${SITE.email}`}><Icon name="mail" />{SITE.email}</a>
          </span>
        </div>
      </div>

      <header className="top">
        <div className="wrap top-in">
          <Logo />
          <MainNav categories={categories} />
          <form action="/products" className="search">
            <Icon name="search" />
            <input name="q" placeholder="Search resin, glitter…" aria-label="Search products" />
          </form>
          <CartLink />
        </div>
      </header>

      <main>{children}</main>

      <section className="wrap cta-band reveal">
        <div className="cta-in">
          <div>
            <span className="eyebrow light">Bulk and dealer orders</span>
            <h2>Need resin in bulk? Get factory prices.</h2>
            <p>Talk to us directly for large packs, dealer rates and custom orders.</p>
          </div>
          <div className="cta-btns">
            <a href={whatsappLink("Hello, I want to place a bulk / dealer order.")} className="btn btn-white" target="_blank" rel="noopener">Bulk order on WhatsApp</a>
            <a href={SITE.phoneLink} className="btn btn-ghost">Call {SITE.phone}</a>
          </div>
        </div>
      </section>

      <footer className="foot">
        <div className="wrap foot-grid">
          <div>
            <Logo light />
            <p>Manufacturer of epoxy resin and resin art supplies. Quality resin at fair prices, sent from Surat across India.</p>
            <Socials className="on-dark" />
          </div>
          <div>
            <h2 className="foot-h">Shop</h2>
            {categories.map((c) => <Link key={c.id} href={`/products?category=${c.slug}`}>{c.name}</Link>)}
            <Link href="/products">All products</Link>
            <Link href="/about">About us</Link>
            <Link href="/why-us">Why us</Link>
            <Link href="/gallery">Gallery</Link>
            <Link href="/cart">Your cart</Link>
          </div>
          <div>
            <h2 className="foot-h">Policies</h2>
            {POLICY_LINKS.map(([slug, title]) => <Link key={slug} href={`/terms/${slug}`}>{title}</Link>)}
          </div>
          <div>
            <h2 className="foot-h">Contact</h2>
            <a href={SITE.phoneLink} className="foot-ic"><Icon name="phone" />{SITE.phone}</a>
            <a href={`mailto:${SITE.email}`} className="foot-ic"><Icon name="mail" />{SITE.email}</a>
            <a href={SITE.map} target="_blank" rel="noopener" className="foot-ic addr-link"><Icon name="pin" />{SITE.address}</a>
            <span className="foot-ic"><Icon name="receipt" />GST: {SITE.gst}</span>
          </div>
        </div>
        <div className="wrap foot-bottom">
          <span>© {new Date().getFullYear()} {SITE.name}, Surat. All rights reserved.</span>
          <span>Cash on delivery · GST invoice · Made in India</span>
          <span>Designed and developed by <b>Zaybx</b></span>
        </div>
      </footer>

      <a className="wa-float" href={whatsappLink("Hello Gujarat Sales, I have a query.")} target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.4 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7a11.4 11.4 0 0 1-4.4-3.9c-.3-.5-1.1-1.6-1.1-3s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.2Z" /></svg>
      </a>
      <Reveal />
    </>
  );
}
