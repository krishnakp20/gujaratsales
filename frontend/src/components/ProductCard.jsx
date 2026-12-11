import Link from "next/link";
import { rupees } from "@/lib/api";
import { artFor } from "@/lib/site";
import Icon from "@/components/Icon";

export default function ProductCard({ p, i = 0 }) {
  const off = p.mrp_from && p.price_from && Number(p.mrp_from) > Number(p.price_from)
    ? Math.round((1 - p.price_from / p.mrp_from) * 100)
    : 0;
  return (
    <Link href={`/products/${p.slug}`} className="card reveal" style={{ "--rd": `${(i % 4) * 80}ms` }}>
      <div className="card-img" style={p.image_url ? undefined : { background: artFor(p.category_slug) }}>
        {p.image_url && <img src={p.image_url} alt={p.name} loading="lazy" />}
        {off > 0 && <span className="badge">{off}% OFF</span>}
        <span className="card-view">View options <Icon name="arrow" /></span>
      </div>
      <div className="card-body">
        <div className="card-cat">{p.category_name}</div>
        <div className="card-name">{p.name}</div>
        <div className="price">
          {p.variant_count > 1 && <small>from</small>}
          <b>{rupees(p.price_from)}</b>
          {off > 0 && <s>{rupees(p.mrp_from)}</s>}
        </div>
        <div className="card-foot">
          <span>{p.variant_count > 1 ? `${p.variant_count} options` : "1 option"}</span>
          <span className="card-go" aria-hidden="true"><Icon name="arrow" /></span>
        </div>
      </div>
    </Link>
  );
}
