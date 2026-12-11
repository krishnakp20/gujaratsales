import Link from "next/link";
import { api } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import PageBanner from "@/components/PageBanner";
import Icon from "@/components/Icon";

export const metadata = { title: "Products" };

export default async function Products({ searchParams }) {
  const { category, q } = await searchParams;
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  const qs = params.toString() ? `?${params}` : "";
  const [categories, products] = await Promise.all([
    api("/api/categories"),
    api(`/api/products${qs}`),
  ]);
  const current = categories.find((c) => c.slug === category);
  const total = categories.reduce((n, c) => n + c.product_count, 0);

  const title = q ? `Results for "${q}"` : current ? current.name : "All products";
  const crumbs = current || q
    ? [["Home", "/"], ["Products", "/products"], [q ? "Search" : current.name]]
    : [["Home", "/"], ["Products"]];

  return (
    <>
      <PageBanner crumbs={crumbs} title={title}
        sub={current?.description || (q ? null : "Epoxy resin, glitter powders and chunk glitter, straight from our Surat unit.")}>
        <div className="filters">
          <Link href="/products" className={!category && !q ? "on" : ""}>All <small>{total}</small></Link>
          {categories.map((c) => (
            <Link key={c.id} href={`/products?category=${c.slug}`} className={c.slug === category ? "on" : ""}>
              {c.name} <small>{c.product_count}</small>
            </Link>
          ))}
        </div>
      </PageBanner>

      <div className="wrap section">
        <div className="list-bar">
          <span className="muted">{products.length} {products.length === 1 ? "product" : "products"}</span>
        </div>
        {products.length === 0 ? (
          <div className="empty">
            <span className="empty-ic"><Icon name="search" /></span>
            <h2>No products found</h2>
            <p className="muted">Try another word, or see everything we make.</p>
            <Link href="/products" className="btn">See all products</Link>
          </div>
        ) : (
          <div className="grid">
            {products.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
          </div>
        )}
      </div>
    </>
  );
}
