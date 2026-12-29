import { DealerProfileForm } from "@/components/DealerProfileForm";
import { getDealer } from "@/lib/dealer-account";

export default async function DealerProfilePage() {
  const dealer = await getDealer();
  return (
    <>
      <h1 className="section-header__title">Profile</h1>
      <DealerProfileForm dealer={dealer} />
    </>
  );
}
