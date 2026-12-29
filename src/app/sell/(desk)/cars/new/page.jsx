import { UsedCarForm } from "@/components/UsedCarForm";
import { getSeller } from "@/lib/seller";

export default async function NewUsedCarPage() {
  const seller = await getSeller();
  return (
    <>
      <header className="section-header">
        <h1 className="section-header__title">Add a used car</h1>
        <p className="section-header__text">Add the car, specification and owner details. Photos can be added on the next screen. Active listings appear on the used cars page.</p>
      </header>
      <UsedCarForm seller={seller} />
    </>
  );
}
