import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import VariantPicker from "@/components/VariantPicker";
import ProductCard from "@/components/ProductCard";
import Gallery from "@/components/Gallery";
import Icon from "@/components/Icon";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await api(`/api/products/${slug}`);
  if (!p) return {};
  return {
    title: p.meta_title || p.name,
    description: p.meta_description || p.short_description,
  };
}

const PERKS = [
  ["factory", "Direct from manufacturer", "Fresh stock from our Surat unit"],
  ["wallet", "Cash on delivery", "Pay when the parcel arrives"],
  ["receipt", "GST invoice", "Add your GST number at checkout"],
  ["box", "Safe packing", "Sealed and packed with care"],
];

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const p = await api(`/api/products/${slug}`);
  if (!p) notFound();
  const related = p.category_slug
    ? (await api(`/api/products?category=${p.category_slug}`)).filter((x) => x.slug !== p.slug).slice(0, 4)
    : [];
  const off = p.mrp_from && Number(p.mrp_from) > Number(p.price_from)
    ? Math.round((1 - p.price_from / p.mrp_from) * 100) : 0;

  return (
    <div className="pdp-page">
      <div className="hero-glow soft" aria-hidden="true"><span /><span /></div>
      <div className="wrap section">
        <nav className="crumbs">
          <Link href="/">Home</Link><em>/</em><Link href="/products">Products</Link>
          {p.category_slug && <><em>/</em><Link href={`/products?category=${p.category_slug}`}>{p.category_name}</Link></>}
          <em>/</em><span className="cur">{p.name}</span>
        </nav>

        <div className="pdp">
          <Gallery images={p.images} name={p.name} categorySlug={p.category_slug} off={off} />
          <div className="pdp-info">
            {p.category_slug && <Link href={`/products?category=${p.category_slug}`} className="pdp-cat">{p.category_name}</Link>}
            <h1>{p.name}</h1>
            {p.short_description && <p className="lead">{p.short_description}</p>}
            <VariantPicker productName={p.name} variants={p.variants} />
            <ul className="perks">
              {PERKS.map(([ic, t, d]) => <li key={t}><Icon name={ic} /><b>{t}</b><span>{d}</span></li>)}
            </ul>
          </div>
        </div>

        {p.description && (
          <section className="desc reveal">
            <h2>About this product</h2>
            <p>{p.description}</p>
          </section>
        )}

        {related.length > 0 && (
          <section className="section">
            <div className="sec-title reveal">
              <span className="eyebrow">More like this</span>
              <h2>You may also like</h2>
            </div>
            <div className="grid">{related.map((x, i) => <ProductCard key={x.id} p={x} i={i} />)}</div>
          </section>
        )}
      </div>
    </div>
  );
}
