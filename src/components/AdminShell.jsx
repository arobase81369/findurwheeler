"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "./Icon";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "home" },
  { href: "/admin/leads", label: "Leads", icon: "users" },
  { href: "/admin/reports", label: "Reports", icon: "calendar" },
  { href: "/admin/dealers", label: "Dealers", icon: "building" },
  { href: "/admin/users", label: "Customers", icon: "users" },
  { href: "/admin/display", label: "Display", icon: "sliders" },
];

export function AdminShell({ children, title }) {
  const router = useRouter();
  const pathname = usePathname();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <Icon name="car" size={22} />
          <span>FindUrWheeler</span>
        </div>

        <nav className="admin-sidebar__nav" aria-label="Admin">
          {NAV.map((item) => {
            const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-sidebar__link${active ? " is-active" : ""}`}
              >
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <button type="button" className="admin-sidebar__logout" onClick={logout}>
          <Icon name="x" size={18} />
          <span>Sign out</span>
        </button>
      </aside>

      <div className="admin-main">
        <header className="admin-header">
          <h1 className="admin-header__title">{title}</h1>
        </header>
        <div className="admin-content">
          {children}
        </div>
      </div>
    </div>
  );
}
