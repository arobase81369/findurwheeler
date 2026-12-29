import Link from "next/link";
import { notFound } from "next/navigation";
import { UsedCarForm, UsedCarPhotos } from "@/components/UsedCarForm";
import { DeleteListing } from "@/components/DeleteListing";
import { getSeller, ownedCar } from "@/lib/seller";

export default async function EditUsedCarPage({ params }) {
  const { id } = await params;
  const seller = await getSeller();
  let car = null;
  try {
    car = await ownedCar(seller, id);
  } catch (error) {
    if (error.status === 404) notFound();
    throw error;
  }

  return (
    <>
      <header className="section-header">
        <h1 className="section-header__title">{car.title}</h1>
        <Link href={`/used-cars/${car.id}`}>View public page</Link>
      </header>
      <UsedCarPhotos car={car} />
      <UsedCarForm car={car} seller={seller} />
      <DeleteListing id={car.id} />
    </>
  );
}
