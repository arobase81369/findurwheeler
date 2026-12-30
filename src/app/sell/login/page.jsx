import { redirect } from "next/navigation";
import { AuthGate } from "@/components/AuthGate";
import { getSeller } from "@/lib/seller";

export const dynamic = "force-dynamic";
export const metadata = { title: "Seller login", robots: { index: false, follow: false } };

export default async function SellerLoginPage() {
  if (await getSeller()) redirect("/sell");
  return (
    <section className="container page-section">
      <AuthGate initial="seller" />
    </section>
  );
}
