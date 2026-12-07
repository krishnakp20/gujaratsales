import Link from "next/link";

// Gujarat Sales logo (public/logo.svg, the same file as on gujaratsales.com).
// "light" is for dark backgrounds: the logo sits on a white chip.
export default function Logo({ light = false }) {
  return (
    <Link href="/" className={`logo${light ? " light" : ""}`} aria-label="Gujarat Sales home">
      <span className="logo-img"><img src="/logo.svg" alt="" width="92" height="50" /></span>
      <span className="logo-text">Gujarat Sales</span>
    </Link>
  );
}
