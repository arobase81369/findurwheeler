import { redirect } from "next/navigation";
import { SellerAuthForm } from "@/components/SellerAuthForm";
import { getSeller } from "@/lib/seller";

export const dynamic = "force-dynamic";
export const metadata = { title: "Register to sell", robots: { index: false, follow: false } };

export default async function SellerRegisterPage() {
  if (await getSeller()) redirect("/sell");
  return (
    <section className="container page-section seller-gate">
      <h1 className="section-header__title">Register to sell a car</h1>
      <SellerAuthForm mode="register" />
    </section>
  );
}
