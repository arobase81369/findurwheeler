import Link from "next/link";
import { buildAlerts, getSeller, listOwnedCars, listSellerEnquiries } from "@/lib/seller";

export default async function AlertsPage() {
  const seller = await getSeller();
  let alerts = [];
  let error = "";
  try {
    const [cars, enquiries] = await Promise.all([listOwnedCars(seller), listSellerEnquiries(seller)]);
    alerts = buildAlerts(cars, enquiries);
  } catch (err) {
    error = err.message || "Could not load alerts.";
  }

  return (
    <>
      <header className="section-header">
        <h1 className="section-header__title">Alerts</h1>
      </header>
      {error ? <p className="lead-form__status is-error">{error}</p> : null}
      {alerts.length ? (
        <ul className="seller-alerts">
          {alerts.map((alert) => (
            <li key={alert.id} className={`is-${alert.tone}`}>
              <span>{alert.text}</span>
              <Link href={alert.href}>Open</Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="section-header__text">Nothing needs attention.</p>
      )}
    </>
  );
}
