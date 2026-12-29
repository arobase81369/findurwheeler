import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { Icon } from "@/components/Icon";
import { isAdmin, apiKey } from "@/lib/admin";
import { getDashboard } from "@/lib/admin-api";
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
  const dealerTotal = data.dealers?.total ?? data.dealer_total ?? null;
  const carTotal = data.cars?.active ?? data.active_cars ?? null;
  const byStatus = data.leads?.by_status;
  const statusEntries = byStatus && !Array.isArray(byStatus)
    ? Object.entries(byStatus)
    : Array.isArray(byStatus)
      ? byStatus.map((row) => [row.status, row.count])
      : [];

  let dealers = [];
  let carCount = carTotal;
  if (dealerTotal == null) {
    try { dealers = await getDealers(); } catch { dealers = []; }
  }
  if (carCount == null) {
    try { carCount = (await getCars({ includeTour: true })).length; } catch { carCount = 0; }
  }

  const stats = [
    { label: "Cars", value: carCount ?? 0, icon: "car", accent: "green" },
    { label: "Dealers", value: dealerTotal ?? dealers.length, icon: "building", accent: "blue" },
    { label: "Leads today", value: data.leads?.today ?? "—", icon: "users", accent: "amber" },
    { label: "Leads (7 days)", value: data.leads?.last_7_days ?? "—", icon: "calendar", accent: "purple" },
  ];

  return (
    <AdminShell title="Dashboard">
      {leadError ? <p className="lead-form__status is-error">{leadError}</p> : null}

      <div className="admin-stats">
        {stats.map((stat) => (
          <article key={stat.label} className={`admin-stat-card admin-stat-card--${stat.accent}`}>
            <div className="admin-stat-card__icon">
              <Icon name={stat.icon} size={22} />
            </div>
            <div>
              <p className="admin-stat-card__label">{stat.label}</p>
              <p className="admin-stat-card__value">{stat.value}</p>
            </div>
          </article>
        ))}
      </div>

      {statusEntries.length > 0 ? (
        <section className="admin-panel">
          <h2 className="admin-panel__title">Leads by status</h2>
          <ul className="admin-status-list">
            {statusEntries.map(([status, count]) => (
              <li key={status}>
                <span className="admin-status-list__name">{status}</span>
                <span className="admin-status-list__count">{count}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </AdminShell>
  );
}
