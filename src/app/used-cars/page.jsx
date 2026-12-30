import Link from "next/link";
import { UsedCityFilter } from "@/components/UsedCityFilter";
import { carImage, formatInr, getUsedCars } from "@/lib/used-cars";

export const metadata = {
  title: "Used Cars for Sale in India",
  description: "Browse used cars listed by owners and dealers. Filter by city, price, fuel and body type.",
  keywords: ["used cars", "second hand cars", "sell used car", "used car dealers"],
  alternates: { canonical: "/used-cars" },
};

export default async function UsedCarsPage({ searchParams }) {
  const query = await searchParams;
  const filters = {
    search: query.q || "",
    city: query.city || "",
    fuel_type: query.fuel || "",
    transmission: query.transmission || "",
    body_type: query.body || "",
    min_price: query.min || "",
    max_price: query.max || "",
  };
  let cars = [];
  let error = "";
  try {
    const result = await getUsedCars(filters);
    cars = result.cars;
  } catch {
    error = "Used car listings are unavailable right now.";
  }

  return (
    <section className="container page-section">
      <header className="section-header">
        <h1 className="section-header__title">Used cars</h1>
        <p className="section-header__text">Cars listed by owners and dealers. Prices are set by the seller.</p>
        <Link href="/sell/register" className="btn btn--primary btn--sm">Sell your car</Link>
      </header>

      <form className="used-filters" action="/used-cars">
        <input className="field__control" name="q" defaultValue={filters.search} placeholder="Search title or city" />
        <UsedCityFilter defaultValue={filters.city} />
        <select className="field__control" name="fuel" defaultValue={filters.fuel_type}>
          <option value="">Fuel</option>
          {["Petrol", "Diesel", "CNG", "Electric", "Hybrid"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className="field__control" name="transmission" defaultValue={filters.transmission}>
          <option value="">Transmission</option>
          <option>Manual</option>
          <option>Automatic</option>
        </select>
        <select className="field__control" name="body" defaultValue={filters.body_type}>
          <option value="">Body</option>
          {["Hatchback", "Sedan", "SUV", "MUV"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <input className="field__control" name="min" inputMode="numeric" defaultValue={filters.min_price} placeholder="Min ₹" />
        <input className="field__control" name="max" inputMode="numeric" defaultValue={filters.max_price} placeholder="Max ₹" />
        <button className="btn btn--primary" type="submit">Search</button>
      </form>

      {error ? <p className="lead-form__status is-error">{error}</p> : null}
      <p className="result-count">{cars.length} used car{cars.length === 1 ? "" : "s"}</p>
      {cars.length ? (
        <ul className="used-grid">
          {cars.map((car) => (
            <li key={car.id}>
              <Link href={`/used-cars/${car.id}`} className="used-card">
                {carImage(car) ? <img src={carImage(car)} alt="" /> : <span className="used-card__ph">No photo</span>}
                <div>
                  <strong>{car.title}</strong>
                  <span className="used-card__price">{formatInr(car.price)}</span>
                  <span>{[car.year, car.mileage ? `${Number(car.mileage).toLocaleString("en-IN")} km` : "", car.fuel_type, car.city].filter(Boolean).join(" · ")}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="section-header__text">No active listings match these filters.</p>
      )}
    </section>
  );
}
