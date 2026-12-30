import { dealerLeads, getDealer } from "@/lib/dealer-account";

export default async function DealerOtherPage() {
  const dealer = await getDealer();
  let leads = [];
  try {
    leads = await dealerLeads();
  } catch {
    leads = [];
  }
  const other = leads.filter((lead) => {
    const type = String(lead.lead_type || "").toLowerCase();
    return !lead.car_id && !lead.car_name || type === "other" || type === "contact";
  });

  return (
    <>
      <h1 className="section-header__title">Other</h1>
      <p className="section-header__text">General messages that are not tied to one car, plus notes for this dealership.</p>
      {dealer?.description ? <p>{dealer.description}</p> : null}
      {other.length ? (
        <ul className="seller-leads">
          {other.map((lead) => (
            <li key={lead.id}>
              <strong>{lead.customer_name || "Customer"}</strong>
              <span className="status-pill">{lead.lead_status || lead.lead_type || "other"}</span>
              <p><a href={`tel:${lead.phone}`}>{lead.phone}</a>{lead.city ? ` · ${lead.city}` : ""}</p>
              {lead.message ? <p>{lead.message}</p> : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="section-header__text">No general messages yet. Car enquiries stay under Enquiries.</p>
      )}
    </>
  );
}
