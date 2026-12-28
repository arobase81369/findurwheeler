"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export function AdminShell({ children, title }) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <section className="container page-section">
      <div className="admin-bar">
        <h1 className="section-header__title">{title}</h1>
        <nav className="admin-nav" aria-label="Admin">
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/leads">Leads</Link>
          <Link href="/admin/reports">Reports</Link>
          <Link href="/admin/dealers">Dealers</Link>
          <Link href="/admin/users">Customers</Link>
          <button type="button" className="text-button" onClick={logout}>Sign out</button>
        </nav>
      </div>
      {children}
    </section>
  );
}
