import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { isAdmin, apiKey } from "@/lib/admin";
import { getDashboard, getAdminLeads } from "@/lib/admin-api";
import { getDealers } from "@/lib/dealers";
import { getCars } from "@/lib/cars";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin dashboard", robots: { index: false, follow: false } };

export default async function AdminHomePage() {
  if (!(await isAdmin())) redirect("/admin/login");

  let dashboard = null;
  let leadError = null;
  if (apiKey()) {
    try {
      dashboard = await getDashboard();
    } catch (error) {
      leadError = error.message;
    }
  } else {
    leadError = "Set FWY_API_KEY on the server to load dashboard data.";
  }

  const data = dashboard?.data || dashboard || {};
  const leadTotal = data.leads?.total ?? data.lead_total ?? null;
  const dealerTotal = data.dealers?.total ?? data.dealer_total ?? null;
  const carTotal = data.cars?.active ?? data.active_cars ?? null;
  const byStatus = data.leads?.by_status || data.by_status || [];

  let dealers = [];
  let carCount = carTotal;
  if (dealerTotal == null) {
    try { dealers = await getDealers(); } catch { dealers = []; }
  }
  if (carCount == null) {
    try { carCount = (await getCars({ includeTour: true })).length; } catch { carCount = 0; }
  }

  return (
    <AdminShell title="Dashboard">
      <div className="admin-stats">
        <article className="dealer-card"><p className="dealer-card__meta">Cars</p><p className="admin-stat">{carCount ?? 0}</p></article>
        <article className="dealer-card"><p className="dealer-card__meta">Dealers</p><p className="admin-stat">{dealerTotal ?? dealers.length}</p></article>
        <article className="dealer-card"><p className="dealer-card__meta">Leads</p><p className="admin-stat">{leadTotal ?? "—"}</p></article>
      </div>
      {leadError ? <p className="lead-form__status is-error">{leadError}</p> : null}
      {Array.isArray(byStatus) && byStatus.length ? (
        <ul className="admin-type-list">
          {byStatus.map((row) => (
            <li key={row.status}><strong>{row.status}</strong> · {row.count}</li>
          ))}
        </ul>
      ) : null}
    </AdminShell>
  );
}
