import CheckoutForm from "@/components/CheckoutForm";
import PageBanner from "@/components/PageBanner";

export const metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <>
      <PageBanner crumbs={[["Home", "/"], ["Cart", "/cart"], ["Checkout"]]} title="Checkout" sub="Pay cash on delivery. We call to confirm before sending." />
      <div className="wrap section">
        <CheckoutForm />
      </div>
    </>
  );
}
