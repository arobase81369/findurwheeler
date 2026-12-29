import Link from "next/link";
import { buildAlerts, getSeller, listOwnedCars, listSellerEnquiries } from "@/lib/seller";

export default async function SellerHome() {
  const seller = await getSeller();
  let cars = [];
  let enquiries = [];
  let error = "";
  try {
    [cars, enquiries] = await Promise.all([listOwnedCars(seller), listSellerEnquiries(seller)]);
  } catch (err) {
    error = err.message || "Could not load your dashboard.";
  }
  const alerts = buildAlerts(cars, enquiries);
  const active = cars.filter((car) => car.status === "active").length;
  const sold = cars.filter((car) => car.status === "sold" || car.status === "reserved").length;
  const stats = [
    ["Cars added", cars.length, "/sell/cars"],
    ["Active", active, "/sell/cars"],
    ["Sold / reserved", sold, "/sell/cars"],
    ["Enquiries", enquiries.length, "/sell/enquiries"],
    ["Alerts", alerts.length, "/sell/alerts"],
  ];

  return (
    <>
      <header className="section-header">
        <h1 className="section-header__title">Seller dashboard</h1>
        <p className="section-header__text">List a used car, track enquiries, and update the status.</p>
      </header>
      {error ? <p className="lead-form__status is-error">{error}</p> : null}
      <ul className="seller-stats">
        {stats.map(([label, value, href]) => (
          <li key={label}>
            <Link href={href}>
              <strong>{value}</strong>
              <span>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/sell/cars/new" className="btn btn--primary">Add a car</Link>
    </>
  );
}
