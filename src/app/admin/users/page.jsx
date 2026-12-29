import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { isAdmin, apiKey } from "@/lib/admin";
import { getAdminUsers } from "@/lib/admin-api";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin users", robots: { index: false, follow: false } };

export default async function AdminUsersPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  let users = [];
  let error = null;
  if (!apiKey()) error = "Set FWY_API_KEY on the server.";
  else {
    try { users = await getAdminUsers(); }
    catch (err) { error = err.message; }
  }

  return (
    <AdminShell title="Customers">
      <p className="section-header__text">Customer profiles from WordPress (`/users`). These are not WordPress login accounts.</p>
      {error ? <p className="lead-form__status is-error">{error}</p> : null}
      {users.length ? (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Phone</th><th>Email</th><th>City</th><th>Status</th></tr></thead>
            <tbody>
              {users.filter((user) => user.email !== "display-settings@findurwheeler.local").map((user) => (
                <tr key={user.id}>
                  <td>{[user.first_name, user.last_name].filter(Boolean).join(" ") || "—"}</td>
                  <td>{user.phone || "—"}</td>
                  <td>{user.email || "—"}</td>
                  <td>{user.city || "—"}</td>
                  <td>{user.status || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : !error ? <p>No customer profiles yet.</p> : null}
    </AdminShell>
  );
}
