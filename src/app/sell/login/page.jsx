import { SellerAuthForm } from "@/components/SellerAuthForm";

export const metadata = {
  title: "Seller login",
  robots: { index: false, follow: false },
};

export default function SellerLoginPage() {
  return (
    <section className="container page-section seller-gate">
      <h1 className="section-header__title">Seller login</h1>
      <SellerAuthForm mode="login" />
    </section>
  );
}
