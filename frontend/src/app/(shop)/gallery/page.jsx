import Link from "next/link";
import PageBanner from "@/components/PageBanner";
import GalleryGrid from "@/components/GalleryGrid";
import Icon from "@/components/Icon";
import { api } from "@/lib/api";
import { whatsappLink } from "@/lib/site";

// Gallery (About us > Gallery). Photos are managed in Admin > Gallery; until any
// are added, the API returns the product photos.
export const metadata = {
  title: "Gallery",
  description: "Photos of Gujarat Sales resin, glitter and resin art from Surat.",
};

export default async function Gallery() {
  const photos = await api("/api/gallery").catch(() => []);

  return (
    <>
      <PageBanner crumbs={[["Home", "/"], ["About us", "/about"], ["Gallery"]]} title="Gallery"
        sub="Our products and the work our customers make with them." />
      <section className="wrap section">
        {!photos || photos.length === 0 ? (
          <div className="empty">
            <span className="empty-ic"><Icon name="image" /></span>
            <h2>Photos coming soon</h2>
            <p className="muted">Meanwhile, have a look at our products.</p>
            <Link href="/products" className="btn">Explore products</Link>
          </div>
        ) : <GalleryGrid photos={photos} />}
        <div className="gal-cta">
          <p>Want photos of a product or your order? Ask us on WhatsApp.</p>
          <a href={whatsappLink("Hello Gujarat Sales, please share photos of your products.")} className="btn btn-line" target="_blank" rel="noopener">Ask on WhatsApp</a>
        </div>
      </section>
    </>
  );
}
