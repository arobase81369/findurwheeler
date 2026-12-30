"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const LINKS = [
  { href: "/dealer", label: "Overview" },
  { href: "/dealer/leads", label: "Enquiries" },
  { href: "/dealer/other", label: "Other" },
  { href: "/dealer/profile", label: "Profile" },
];

export function DealerShell({ dealer, children }) {
  const pathname = usePathname();
  const router = useRouter();
  async function logout() {
    await fetch("/api/dealer/logout", { method: "POST" });
    router.push("/dealers");
    router.refresh();
  }
  return (
    <div className="seller">
      <aside className="seller__side">
        <p className="seller__hello">{dealer.name || "Dealership"}</p>
        <p className="seller__phone">{dealer.email}</p>
        <nav className="seller__nav">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={pathname === link.href ? "is-active" : ""}>{link.label}</Link>
          ))}
        </nav>
        <button type="button" className="btn btn--secondary btn--sm" onClick={logout}>Logout</button>
      </aside>
      <div className="seller__main">{children}</div>
    </div>
  );
}
