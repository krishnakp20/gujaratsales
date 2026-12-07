import Link from "next/link";
import { notFound } from "next/navigation";
import PageBanner from "@/components/PageBanner";
import { api } from "@/lib/api";
import { EFFECTIVE, POLICY_LINKS, getPolicies } from "@/lib/policies";
import { SITE, whatsappLink } from "@/lib/site";

// Delivery charges come from the backend settings, so the policy always matches checkout.
async function load() {
  const opts = await api("/api/checkout/options").catch(() => null);
  return getPolicies(opts || undefined);
}

export function generateStaticParams() {
  return POLICY_LINKS.map(([slug]) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = (await load())[slug];
  return p ? { title: p.title, description: p.intro.slice(0, 155) } : {};
}

// "See our [[Refund Policy|/terms/refund]]" -> text with a link.
function Rich({ text }) {
  return text.split(/(\[\[[^\]]+\]\])/).map((part, i) => {
    const m = part.match(/^\[\[([^|]+)\|([^\]]+)\]\]$/);
    return m ? <Link key={i} href={m[2]}>{m[1]}</Link> : part;
  });
}

export default async function PolicyPage({ params }) {
  const { slug } = await params;
  const p = (await load())[slug];
  if (!p) notFound();

  return (
    <>
      <PageBanner crumbs={[["Home", "/"], ["Policies"], [p.title]]} title={p.title} sub={`Effective date: ${EFFECTIVE}`} />
      <div className="wrap section policy-grid">
        <aside className="policy-nav">
          <h4>Policies</h4>
          {POLICY_LINKS.map(([s, t]) => (
            <Link key={s} href={`/terms/${s}`} className={s === slug ? "on" : ""}>{t}</Link>
          ))}
          <div className="policy-help">
            <b>Need help?</b>
            <span>Call or WhatsApp us, we reply quickly.</span>
            <a href={SITE.phoneLink}>{SITE.phone}</a>
            <a href={whatsappLink(`Hello Gujarat Sales, I have a question about the ${p.title}.`)} target="_blank" rel="noopener">Chat on WhatsApp →</a>
          </div>
        </aside>

        <article className="policy">
          <p className="policy-intro">{p.intro}</p>
          {p.sections.map(([h, ...parts], i) => (
            <section key={h}>
              <h2><span>{i + 1}</span>{h}</h2>
              {parts.map((body, j) => Array.isArray(body)
                ? <ul key={j}>{body.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>
                : <p key={j}><Rich text={body} /></p>)}
            </section>
          ))}
          <p className="policy-close">{p.closing}</p>
        </article>
      </div>
    </>
  );
}
