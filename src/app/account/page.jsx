import Link from "next/link";
import { redirect } from "next/navigation";
import { WishlistList } from "@/components/WishlistList";
import { getAdminLeads } from "@/lib/admin-api";
import { apiKey } from "@/lib/admin";
import { getUser } from "@/lib/user-session";
import { AccountLogout } from "@/components/AccountLogout";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your account", robots: { index: false, follow: false } };

export default async function AccountPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  let enquiries = [];
  let note = "";
  if (!apiKey()) {
    note = "Enquiry history needs the site API key on the server.";
  } else {
    try {
      const leads = await getAdminLeads();
      enquiries = leads.filter((lead) => String(lead.phone || "").replace(/\D/g, "").endsWith(user.phone));
    } catch (error) {
      note = error.message || "Enquiries could not be loaded.";
    }
  }

  return (
    <section className="container page-section">
      <div className="account-grid">
        <article className="account-card">
          <h1>Your account</h1>
          <p>{user.name || "Member"}</p>
          <p>{user.phone}</p>
          <AccountLogout />
          <p><Link href="/wishlist">Open wishlist</Link></p>
        </article>
        <article className="account-card">
          <h2>Saved cars</h2>
          <WishlistList />
        </article>
        <article className="account-card account-card--wide">
          <h2>Previous enquiries</h2>
          {note ? <p className="section-header__text">{note}</p> : null}
          {enquiries.length ? (
            <ul className="account-list">
              {enquiries.map((lead) => (
                <li key={lead.id}>
                  <span>{lead.lead_type || "Enquiry"}{lead.car_name ? ` · ${lead.car_name}` : ""}</span>
                  <span className="status-pill">{lead.lead_status || lead.status || "new"}</span>
                </li>
              ))}
            </ul>
          ) : !note ? (
            <p className="section-header__text">No enquiries for this number yet. <Link href="/contact">Send one</Link>.</p>
          ) : null}
        </article>
      </div>
    </section>
  );
}
