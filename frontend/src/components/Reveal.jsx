"use client";

import { useEffect } from "react";

// Fades sections in as they scroll into view. Any element with class "reveal"
// takes part. Without JavaScript nothing is hidden (the "rv" class is only
// added here), so search engines and slow phones still see everything.
// It also adds "live" on the visitor's first scroll, touch, mouse move or key:
// the looping hero motion (CSS ".live ...") waits for that, so the page is
// still while it loads.
export default function Reveal() {
  useEffect(() => {
    const root = document.documentElement;
    const wake = () => { root.classList.add("live"); off(); };
    const evs = ["pointermove", "pointerdown", "scroll", "keydown", "touchstart"];
    const off = () => evs.forEach((e) => window.removeEventListener(e, wake));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) evs.forEach((e) => window.addEventListener(e, wake, { passive: true, once: true }));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    root.classList.add("rv");
    const io = new IntersectionObserver((list) => {
      for (const e of list) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    const watch = () => document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
    watch();
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { off(); io.disconnect(); mo.disconnect(); root.classList.remove("rv"); };
  }, []);
  return null;
}
