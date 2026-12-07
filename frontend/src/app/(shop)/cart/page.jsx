import CartView from "@/components/CartView";
import PageBanner from "@/components/PageBanner";

export const metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageBanner crumbs={[["Home", "/"], ["Cart"]]} title="Your cart" sub="Check your items, then go to checkout." />
      <div className="wrap section">
        <CartView />
      </div>
    </>
  );
}
