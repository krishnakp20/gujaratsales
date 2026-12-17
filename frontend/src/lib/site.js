// Business details shown on the site (from the current gujaratsales.com).
export const SITE = {
  name: "Gujarat Sales",
  owner: "Mr. Rajesh Pandey",
  phone: "+91 98250 25769",
  phoneLink: "tel:+919825025769",
  whatsapp: "919825025769",
  email: "rajeshpandey0410@gmail.com",
  address: "296, Shivaji Nagar, Sanjay Nagar Circle, Limbayat, Surat - 394210, Gujarat, India",
  gst: "24AJCPP5681R1ZH",
  facebook: "https://www.facebook.com/people/Gujarat-Sales-Surat/100067636183843/",
  instagram: "https://www.instagram.com/gujarat_sales_surat/",
  indiamart: "https://www.indiamart.com/gujarat-sales-surat/profile.html",
  map: "https://maps.google.com/?cid=8896845946977439181", // Gujarat Sales on Google Maps
};

export function whatsappLink(text) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}

// Placeholder artwork until real product photos are uploaded.
const ART = {
  "epoxy-resin": "linear-gradient(135deg,#d9f2ff 0%,#9fd8f0 35%,#4fb3c9 65%,#1f7a8c 100%)",
  "glitter-powder": "radial-gradient(circle at 30% 30%,#fff6c2 0,#f5c542 30%,#d4891c 60%,#7a3e12 100%)",
  "chunk-glitter": "radial-gradient(circle at 70% 30%,#ffd6ec 0,#f08bbf 35%,#a64ca6 70%,#4b2a7b 100%)",
};
// Photo for a category tile and the Category menu, until the admin sets a category image.
const CAT_PHOTO = {
  "epoxy-resin": "https://images.pexels.com/photos/14584462/pexels-photo-14584462.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=600",
  "glitter-powder": "https://images.pexels.com/photos/751373/pexels-photo-751373.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=600",
  "chunk-glitter": "https://images.pexels.com/photos/14501946/pexels-photo-14501946.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=600",
};
export function categoryPhoto(c) {
  return c?.image_url || CAT_PHOTO[c?.slug] || null;
}

export function artFor(slug) {
  return ART[slug] || "linear-gradient(135deg,#eff6fd,#9cc6ee 60%,#0265be)";
}

// Home page photo row, as on the current gujaratsales.com (middle one is the tallest).
// The Pexels photos are free to use. promo.webp is saved in frontend/public/home.
// Pexels resizes on request, so phones get small copies (see sizedSet below).
const PX = "?auto=compress&cs=tinysrgb&fit=crop&w=400&h=1000";

// srcset for a Pexels photo: the same photo at a few widths, keeping its shape.
// Other links (your own photos) are returned as they are.
export function sizedSet(url, widths = [200, 400, 600]) {
  if (!url || !url.includes("images.pexels.com")) return undefined;
  const w0 = Number((url.match(/[?&]w=(\d+)/) || [])[1]);
  const h0 = Number((url.match(/[?&]h=(\d+)/) || [])[1]);
  return widths.map((w) => {
    let u = url.replace(/([?&])w=\d+/, `$1w=${w}`);
    if (w0 && h0) u = u.replace(/([?&])h=\d+/, `$1h=${Math.round((h0 * w) / w0)}`);
    return `${u} ${w}w`;
  }).join(", ");
}
export const HERO_PHOTOS = [
  { src: `https://images.pexels.com/photos/751373/pexels-photo-751373.jpeg${PX}`, alt: "Red glitter", label: "Glitter Powder", href: "/products?category=glitter-powder" },
  { src: `https://images.pexels.com/photos/14501946/pexels-photo-14501946.jpeg${PX}`, alt: "Blue and copper glitter", label: "Chunk Glitter", href: "/products?category=chunk-glitter" },
  { src: `https://images.pexels.com/photos/7256846/pexels-photo-7256846.jpeg${PX}`, alt: "Pink resin coasters", label: "Resin Art", href: "/products?category=epoxy-resin" },
  { src: "/home/promo.webp", alt: "Gujarat Sales resin bottles", label: "Our Resins", href: "/products" },
  { src: `https://images.pexels.com/photos/7256641/pexels-photo-7256641.jpeg${PX}`, alt: "Pouring resin into moulds", label: "Casting Resin", href: "/products?category=epoxy-resin" },
  { src: `https://images.pexels.com/photos/4631969/pexels-photo-4631969.jpeg${PX}`, alt: "Glitter in syringes", label: "Colour Glitter", href: "/products?category=glitter-powder" },
  { src: `https://images.pexels.com/photos/14584462/pexels-photo-14584462.jpeg${PX}`, alt: "Resin art", label: "Epoxy Art", href: "/products?category=epoxy-resin" },
];
