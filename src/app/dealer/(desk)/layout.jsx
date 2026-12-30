import { redirect } from "next/navigation";
import { DealerShell } from "@/components/DealerShell";
import { getDealer } from "@/lib/dealer-account";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function DealerLayout({ children }) {
  const dealer = await getDealer();
  if (!dealer) redirect("/dealers");
  return (
    <section className="container page-section">
      <DealerShell dealer={dealer}>{children}</DealerShell>
    </section>
  );
}
