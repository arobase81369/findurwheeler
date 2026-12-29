import { getSeller, listSellerEnquiries } from "@/lib/seller";

export default async function EnquiriesPage() {
  const seller = await getSeller();
  let leads = [];
  let error = "";
  try {
    leads = await listSellerEnquiries(seller);
  } catch (err) {
    error = err.message || "Could not load enquiries.";
  }

  return (
    <>
      <header className="section-header">
        <h1 className="section-header__title">Enquiries</h1>
        <p className="section-header__text">People who asked about your listings.</p>
      </header>
      {error ? <p className="lead-form__status is-error">{error}</p> : null}
      {leads.length ? (
        <ul className="seller-leads">
          {leads.map((lead) => (
            <li key={lead.id}>
              <strong>{lead.customer_name}</strong>
              <span className={`status-pill is-${lead.lead_status || "new"}`}>{lead.lead_status || "new"}</span>
              <p><a href={`tel:${lead.phone}`}>{lead.phone}</a>{lead.city ? ` · ${lead.city}` : ""}</p>
              {lead.message ? <p>{lead.message}</p> : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="section-header__text">No enquiries yet.</p>
      )}
    </>
  );
}
