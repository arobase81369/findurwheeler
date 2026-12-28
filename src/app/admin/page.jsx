import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { isAdmin, apiKey } from "@/lib/admin";
import { getAdminLeads } from "@/lib/admin-api";
import { getDealers } from "@/lib/dealers";
import { getCars } from "@/lib/cars";

export const dynamic = "force-dynamic";

export const metadata = { title: "Admin dashboard", robots: { index: false, follow: false } };

export default async function AdminHomePage() {
  if (!(await isAdmin())) redirect("/admin/login");

  let leads = [];
  let leadError = null;
  if (apiKey()) {
    try {
      leads = await getAdminLeads();
    } catch (error) {
      leadError = error.message;
    }
  } else {
    leadError = "Set FWY_API_KEY on the server to load leads.";
  }

  let dealers = [];
  try {
    dealers = await getDealers();
  } catch {
    dealers = [];
  }

  let carCount = 0;
  try {
    const cars = await getCars({ includeTour: true });
    carCount = cars.length;
  } catch {
    carCount = 0;
  }

  const byType = leads.reduce((acc, row) => {
    const key = row.lead_type || "unknown";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return (
    <AdminShell title="Dashboard">
      <div className="admin-stats">
        <article className="dealer-card"><p className="dealer-card__meta">Cars</p><p className="admin-stat">{carCount}</p></article>
        <article className="dealer-card"><p className="dealer-card__meta">Dealers</p><p className="admin-stat">{dealers.length}</p></article>
        <article className="dealer-card"><p className="dealer-card__meta">Leads</p><p className="admin-stat">{leads.length}</p></article>
      </div>
      {leadError ? <p className="lead-form__status is-error">{leadError}</p> : null}
      {Object.keys(byType).length ? (
        <ul className="admin-type-list">
          {Object.entries(byType).map(([type, count]) => (
            <li key={type}><strong>{type}</strong> · {count}</li>
          ))}
        </ul>
      ) : null}
    </AdminShell>
  );
}
