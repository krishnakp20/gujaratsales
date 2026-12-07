import { SITE, whatsappLink } from "@/lib/site";

const ICONS = {
  facebook: "M14 8.5V6.8c0-.8.5-1 .9-1H17V2.2L14 2.2c-3.3 0-4 2.4-4 4v2.3H7.8V12H10v9.8h4V12h2.9l.4-3.5H14Z",
  instagram: "M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21 7.5c-.1-1.5-.4-2.8-1.5-3.9S17.1 2.2 15.6 2.1c-1.6-.1-6.2-.1-7.8 0-1.5.1-2.8.4-3.9 1.5S2.2 6 2.1 7.5c-.1 1.6-.1 6.2 0 7.8.1 1.5.4 2.8 1.5 3.9s2.4 1.4 3.9 1.5c1.6.1 6.2.1 7.8 0 1.5-.1 2.8-.4 3.9-1.5s1.4-2.4 1.5-3.9c.1-1.6.1-6.2 0-7.8Zm-2 9.5a3.1 3.1 0 0 1-1.8 1.8c-1.2.5-4.1.4-5.4.4s-4.2.1-5.4-.4a3.1 3.1 0 0 1-1.8-1.8c-.5-1.2-.4-4.1-.4-5.4s-.1-4.2.4-5.4a3.1 3.1 0 0 1 1.8-1.8c1.2-.5 4.1-.4 5.4-.4s4.2-.1 5.4.4a3.1 3.1 0 0 1 1.8 1.8c.5 1.2.4 4.1.4 5.4s.1 4.2-.4 5.4Z",
  indiamart: "M4 4h16l1.5 5a3 3 0 0 1-5.5 1.7A3 3 0 0 1 12 12a3 3 0 0 1-4-1.3A3 3 0 0 1 2.5 9L4 4Zm1 9.6V20h5v-4h4v4h5v-6.4a4.6 4.6 0 0 1-3-.9 4.7 4.7 0 0 1-4 1.3 4.7 4.7 0 0 1-4-1.3 4.6 4.6 0 0 1-3 .9Z",
  map: "M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z",
  whatsapp: "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.4 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7a11.4 11.4 0 0 1-4.4-3.9c-.3-.5-1.1-1.6-1.1-3s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.2Z",
};

// Facebook, Instagram, IndiaMART, Google Maps and WhatsApp buttons (Facebook and Instagram links from the old gujaratsales.com Contact page).
export default function Socials({ className = "" }) {
  const items = [
    ["facebook", "Facebook", SITE.facebook],
    ["instagram", "Instagram", SITE.instagram],
    ["indiamart", "IndiaMART", SITE.indiamart],
    ["map", "Find us on Google Maps", SITE.map],
    ["whatsapp", "WhatsApp", whatsappLink("Hello Gujarat Sales!")],
  ];
  return (
    <div className={`socials ${className}`}>
      {items.map(([k, label, href]) => (
        <a key={k} href={href} target="_blank" rel="noopener" className={`soc soc-${k}`} aria-label={label} title={label}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[k]} /></svg>
        </a>
      ))}
    </div>
  );
}
