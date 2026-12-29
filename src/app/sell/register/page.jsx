import { SellerAuthForm } from "@/components/SellerAuthForm";

export const metadata = {
  title: "Register to sell",
  robots: { index: false, follow: false },
};

export default function SellerRegisterPage() {
  return (
    <section className="container page-section seller-gate">
      <h1 className="section-header__title">Register to sell a car</h1>
      <SellerAuthForm mode="register" />
    </section>
  );
}
