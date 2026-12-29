import Link from "next/link";
import { getSeller, listOwnedCars } from "@/lib/seller";
import { carImage, formatInr } from "@/lib/used-cars";

export default async function MyCarsPage() {
  const seller = await getSeller();
  let cars = [];
  let error = "";
  try {
    cars = await listOwnedCars(seller);
  } catch (err) {
    error = err.message || "Could not load cars.";
  }

  return (
    <>
      <header className="section-header">
        <h1 className="section-header__title">My cars</h1>
        <Link href="/sell/cars/new" className="btn btn--primary btn--sm">Add a car</Link>
      </header>
      {error ? <p className="lead-form__status is-error">{error}</p> : null}
      {cars.length ? (
        <ul className="seller-list">
          {cars.map((car) => (
            <li key={car.id}>
              {carImage(car) ? <img src={carImage(car)} alt="" /> : <span className="seller-list__ph">No photo</span>}
              <div>
                <strong>{car.title}</strong>
                <p>{formatInr(car.price)} · {car.city || "City not set"} · {car.status}</p>
              </div>
              <Link href={`/sell/cars/${car.id}`}>Edit</Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="section-header__text">You have not listed a car yet.</p>
      )}
    </>
  );
}
