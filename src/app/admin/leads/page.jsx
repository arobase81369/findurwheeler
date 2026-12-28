import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { isAdmin, apiKey } from "@/lib/admin";
import { getAdminLeads } from "@/lib/admin-api";
import { LeadStatusSelect } from "@/components/LeadStatusSelect";
import { LeadFollowUp } from "@/components/LeadFollowUp";
import { LeadFilters } from "@/components/LeadFilters";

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
  let error = null;
  if (!apiKey()) {
    error = "Set FWY_API_KEY on the server to load leads.";
  } else {
    try {
      leads = await getAdminLeads(suffix);
    } catch (err) {
      error = err.message;
    }
  }

  return (
    <AdminShell title="Leads">
      <p className="section-header__text">
        Enquiries stored in WordPress.{" "}
        <a className="text-link" href="/api/admin/leads/export">Download CSV</a>
      </p>
      <LeadFilters status={status} source={source} />
      {error ? <p className="lead-form__status is-error">{error}</p> : null}
      {leads.length ? (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Phone</th>
                <th>Car</th>
                <th>City</th>
                <th>Status</th><th>Follow-up</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((row) => (
                <tr key={row.id}>
                  <td>{row.customer_name || "—"}</td>
                  <td>{row.lead_type || "—"}</td>
                  <td>{row.phone || "—"}</td>
                  <td>{row.car_name || row.brand_name || "—"}</td>
                  <td>{row.city || "—"}</td>
                  <td><LeadStatusSelect id={row.id} status={row.lead_status || row.status} /></td>
                  <td><LeadFollowUp id={row.id} followUpAt={row.follow_up_at} assignedTo={row.assigned_to} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : !error ? (
        <p>No leads yet.</p>
      ) : null}
    </AdminShell>
  );
}
