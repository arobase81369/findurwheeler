import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { isAdmin } from "@/lib/admin";
import { getDealers } from "@/lib/dealers";
import { getBrands } from "@/lib/cars";
import { DealerForm } from "@/components/DealerForm";
import { DealerRowActions } from "@/components/DealerRowActions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin dealers", robots: { index: false, follow: false } };

export default async function AdminDealersPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  let dealers = [];
  let brands = [];
  let error = null;
  try {
    [dealers, brands] = await Promise.all([getDealers(), getBrands().catch(() => [])]);
  } catch (err) {
    error = err.message || "Could not load dealers.";
  }

  return (
    <AdminShell title="Dealers">
      <DealerForm brands={brands} />
      <p className="section-header__text">
        Active dealers from WordPress. Public locator is at <a className="text-link" href="/dealers">/dealers</a>.
      </p>
      {error ? <p className="lead-form__status is-error">{error}</p> : null}
      {dealers.length ? (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>City</th>
                <th>State</th>
                <th>Phone</th>
                <th>Brands</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {dealers.map((dealer) => (
                <tr key={dealer.id}>
                  <td>{dealer.name}</td>
                  <td>{dealer.city || "—"}</td>
                  <td>{dealer.state || "—"}</td>
                  <td>{dealer.phone || "—"}</td>
                  <td>{dealer.brands?.join(", ") || "—"}</td>
                  <td><DealerRowActions dealer={dealer} brands={brands} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : !error ? (
        <p>No dealers.</p>
      ) : null}
    </AdminShell>
  );
}
