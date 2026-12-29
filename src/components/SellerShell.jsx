"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const LINKS = [
  { href: "/sell", label: "Overview" },
  { href: "/sell/cars", label: "My cars" },
  { href: "/sell/cars/new", label: "Add a car" },
  { href: "/sell/enquiries", label: "Enquiries" },
  { href: "/sell/alerts", label: "Alerts" },
];

export function SellerShell({ seller, children }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/seller/logout", { method: "POST" });
    router.push("/sell/login");
    router.refresh();
  }

  return (
    <div className="seller">
      <aside className="seller__side">
        <p className="seller__hello">Hello, {seller.name || "seller"}</p>
        <p className="seller__phone">{seller.email || seller.phone}</p>
        <nav className="seller__nav" aria-label="Seller">
          {LINKS.map((link) => {
            const active = link.href === "/sell" ? pathname === "/sell" : pathname === link.href || (link.href !== "/sell/cars" && pathname.startsWith(link.href));
            const carsActive = link.href === "/sell/cars" && (pathname === "/sell/cars" || /\/sell\/cars\/\d+/.test(pathname));
            return (
              <Link key={link.href} href={link.href} className={active || carsActive ? "is-active" : ""}>
                {link.label}
              </Link>
            );
          })}
        </nav>
        <button type="button" className="btn btn--secondary btn--sm" onClick={logout}>Logout</button>
      </aside>
      <div className="seller__main">{children}</div>
    </div>
  );
}
