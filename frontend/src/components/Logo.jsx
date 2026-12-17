import Link from "next/link";

// Gujarat Sales logo (public/logo.png, orange G and blue S).
// "light" is for dark backgrounds: white name text.
export default function Logo({ light = false }) {
  return (
    <Link href="/" className={`logo${light ? " light" : ""}`} aria-label="Gujarat Sales home">
      <span className="logo-img"><img src="/logo.webp" alt="" width="76" height="40" /></span>
      <span className="logo-text">Gujarat Sales</span>
    </Link>
  );
}
