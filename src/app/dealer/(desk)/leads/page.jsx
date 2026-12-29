import { dealerLeads } from "@/lib/dealer-account";

export default async function DealerLeadsPage() {
  let leads = [];
  let error = "";
  try {
    leads = await dealerLeads();
  } catch (err) {
    error = err.message || "Could not load enquiries.";
  }
  return (
    <>
      <h1 className="section-header__title">Enquiries</h1>
      {error ? <p className="lead-form__status is-error">{error}</p> : null}
      {leads.length ? (
        <ul className="seller-leads">
          {leads.map((lead) => (
            <li key={lead.id}>
              <strong>{lead.customer_name}</strong>
              <span className="status-pill">{lead.lead_status || "new"}</span>
              <p><a href={`tel:${lead.phone}`}>{lead.phone}</a>{lead.city ? ` · ${lead.city}` : ""}</p>
              {lead.message ? <p>{lead.message}</p> : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="section-header__text">No enquiries assigned to this dealership yet.</p>
      )}
    </>
  );
}
