import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { Icon } from "@/components/Icon";
import { isAdmin, apiKey } from "@/lib/admin";
import { getDashboard } from "@/lib/admin-api";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin reports", robots: { index: false, follow: false } };

export default async function AdminReportsPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  let data = null;
  let error = null;
  if (!apiKey()) {
    error = "Set FWY_API_KEY on the server to load reports.";
  } else {
    try {
      const payload = await getDashboard();
      data = payload?.data || payload;
    } catch (err) {
      error = err.message;
    }
  }

  const leads = data?.leads || {};
  const statusEntries = leads.by_status && typeof leads.by_status === "object"
    ? Object.entries(leads.by_status)
    : [];
  const sources = Array.isArray(leads.by_source) ? leads.by_source : [];
  const recent = Array.isArray(leads.recent) ? leads.recent : [];

  return (
    <AdminShell title="Reports">
      <p className="section-header__text">
        Totals from WordPress <code>GET /dashboard</code>. Lead CSV is on the leads page.
      </p>
      {error ? <p className="lead-form__status is-error">{error}</p> : null}
      {data ? (
        <>
          <div className="admin-stats">
            <article className="admin-stat-card admin-stat-card--blue"><div className="admin-stat-card__icon"><Icon name="users" size={22} /></div><div><p className="admin-stat-card__label">All leads</p><p className="admin-stat-card__value">{leads.total ?? 0}</p></div></article>
            <article className="admin-stat-card admin-stat-card--amber"><div className="admin-stat-card__icon"><Icon name="calendar" size={22} /></div><div><p className="admin-stat-card__label">Today</p><p className="admin-stat-card__value">{leads.today ?? 0}</p></div></article>
            <article className="admin-stat-card admin-stat-card--purple"><div className="admin-stat-card__icon"><Icon name="calendar" size={22} /></div><div><p className="admin-stat-card__label">Last 7 days</p><p className="admin-stat-card__value">{leads.last_7_days ?? 0}</p></div></article>
            <article className="admin-stat-card admin-stat-card--green"><div className="admin-stat-card__icon"><Icon name="building" size={22} /></div><div><p className="admin-stat-card__label">Active dealers</p><p className="admin-stat-card__value">{data.dealers?.active ?? 0}</p></div></article>
          </div>
          <h2 className="section-header__title">By status</h2>
          <ul className="admin-type-list">
            {statusEntries.map(([status, count]) => (
              <li key={status}><strong>{status}</strong> · {count}</li>
            ))}
          </ul>
          <h2 className="section-header__title">By source</h2>
          <ul className="admin-type-list">
            {sources.map((row) => (
              <li key={row.source || "unknown"}><strong>{row.source || "unknown"}</strong> · {row.count}</li>
            ))}
          </ul>
          {recent.length ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Status</th>
                    <th>Source</th>
                    <th>City</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((row) => (
                    <tr key={row.id}>
                      <td>{row.customer_name || "—"}</td>
                      <td>{row.lead_status || "—"}</td>
                      <td>{row.source || "—"}</td>
                      <td>{row.city || "—"}</td>
                      <td>{row.created_at || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </>
      ) : null}
    </AdminShell>
  );
}
