import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { isAdmin, apiKey } from "@/lib/admin";
import { adminGet, getAdminLeads, updateLead } from "@/lib/admin-api";
import { LeadFilters } from "@/components/LeadFilters";
import { LeadTable } from "@/components/LeadTable";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin leads", robots: { index: false, follow: false } };

export default async function AdminLeadsPage({ searchParams }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const params = await searchParams;
  const status = typeof params?.status === "string" ? params.status : "";
  const source = typeof params?.source === "string" ? params.source : "";
  const query = new URLSearchParams();
  if (status) query.set("status", status);
  if (source) query.set("source", source);
  const suffix = query.toString() ? `?${query}` : "";

  let leads = [];
  let dealers = [];
  let error = null;
  if (!apiKey()) {
    error = "Set FWY_API_KEY on the server to load leads.";
  } else {
    try {
      const [rows, dealerPayload] = await Promise.all([
        getAdminLeads(suffix),
        adminGet("/dealers?per_page=100").catch(() => ({ data: [] })),
      ]);
      leads = rows;
      dealers = Array.isArray(dealerPayload?.data) ? dealerPayload.data : [];
      const assigned = leads.filter((lead) => lead.dealer_id && (lead.lead_status || lead.status || "new") === "new");
      await Promise.all(assigned.map((lead) => updateLead(lead.id, { lead_status: "contacted" }).catch(() => null)));
      for (const lead of assigned) lead.lead_status = "contacted";
    } catch (err) {
      error = err.message;
    }
  }

  const counts = leads.reduce((map, lead) => {
    const key = lead.lead_status || lead.status || "new";
    map[key] = (map[key] || 0) + 1;
    return map;
  }, {});
  const sources = leads.reduce((map, lead) => {
    const key = lead.source || "website";
    map[key] = (map[key] || 0) + 1;
    return map;
  }, {});
  const maxSource = Math.max(1, ...Object.values(sources));

  return (
    <AdminShell title="Leads">
      <p className="section-header__text">
        Enquiries stored in WordPress.{" "}
        <a className="text-link" href="/api/admin/leads/export">Download CSV</a>
      </p>
      <ul className="lead-stats">
        <li><strong>{leads.length}</strong><span>Showing</span></li>
        <li><strong>{counts.new || 0}</strong><span>New</span></li>
        <li><strong>{counts.contacted || 0}</strong><span>Contacted</span></li>
        <li><strong>{(counts.qualified || 0) + (counts.converted || 0)}</strong><span>Qualified</span></li>
      </ul>
      {Object.keys(sources).length ? (
        <div className="lead-chart" aria-label="Leads by source">
          {Object.entries(sources).map(([name, count]) => (
            <div className="lead-chart__row" key={name}>
              <span>{name}</span>
              <span className="lead-chart__bar"><span style={{ width: `${Math.round((count / maxSource) * 100)}%` }} /></span>
              <span>{count}</span>
            </div>
          ))}
        </div>
      ) : null}
      <LeadFilters status={status} source={source} />
      {error ? <p className="lead-form__status is-error">{error}</p> : null}
      {leads.length ? <LeadTable leads={leads} dealers={dealers} /> : !error ? (
        <p>No leads yet.</p>
      ) : null}
    </AdminShell>
  );
}
