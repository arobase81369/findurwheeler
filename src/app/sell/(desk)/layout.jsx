import { redirect } from "next/navigation";
import { SellerShell } from "@/components/SellerShell";
import { getSeller } from "@/lib/seller";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function SellerLayout({ children }) {
  const seller = await getSeller();
  if (!seller) redirect("/sell/login");
  return (
    <section className="container page-section">
      <SellerShell seller={seller}>{children}</SellerShell>
    </section>
  );
}
