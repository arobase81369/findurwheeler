import Link from "next/link";
import { dealerLeads, getDealer } from "@/lib/dealer-account";

export default async function DealerHome() {
  const dealer = await getDealer();
  let leads = [];
  let error = "";
  try {
    leads = await dealerLeads();
  } catch (err) {
    error = err.message || "Could not load enquiries.";
  }
  const fresh = leads.filter((lead) => (lead.lead_status || "new") === "new").length;
  return (
    <>
      <header className="section-header">
        <h1 className="section-header__title">{dealer.name}</h1>
        <p className="section-header__text">{[dealer.city, dealer.state].filter(Boolean).join(", ")}</p>
      </header>
      {error ? <p className="lead-form__status is-error">{error}</p> : null}
      <ul className="seller-stats">
        <li><Link href="/dealer/leads"><strong>{leads.length}</strong><span>Enquiries</span></Link></li>
        <li><Link href="/dealer/leads"><strong>{fresh}</strong><span>New</span></Link></li>
      </ul>
    </>
  );
}
