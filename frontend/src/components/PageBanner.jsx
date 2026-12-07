import Link from "next/link";

// Header band for inner pages: breadcrumbs, title and a short line.
// crumbs: [["Home", "/"], ["Products", "/products"], ["Glitter"]]
export default function PageBanner({ crumbs = [], title, sub, children }) {
  return (
    <section className="pbanner">
      <div className="hero-glow" aria-hidden="true"><span /><span /></div>
      <div className="wrap pbanner-in">
        {crumbs.length > 0 && (
          <nav className="crumbs">
            {crumbs.map(([label, href], i) => (
              <span key={i}>
                {i > 0 && <em>/</em>}
                {href ? <Link href={href}>{label}</Link> : <span className="cur">{label}</span>}
              </span>
            ))}
          </nav>
        )}
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
        {children}
      </div>
    </section>
  );
}
