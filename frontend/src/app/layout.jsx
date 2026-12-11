import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";

const heading = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-head" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata = {
  title: { default: "Gujarat Sales | Epoxy Resin Manufacturer, Surat", template: "%s | Gujarat Sales" },
  description: "Epoxy resin for table tops, art and casting, plus glitter powders and chunk glitter for resin art. Manufacturer in Surat, Gujarat.",
};

// The shop frame is in (shop)/layout.jsx and the admin frame in admin/layout.jsx.
export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
