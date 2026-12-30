"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthModal } from "./AuthModal";
import { SellerModal } from "./SellerModal";

const LINKS = [
  { href: "/cars", label: "New" },
  { href: "/used-cars", label: "Used" },
  { href: "/upcoming-cars", label: "Upcoming" },
];

export function MobileDock() {
  const pathname = usePathname() || "/";
  const [loginOpen, setLoginOpen] = useState(false);
  const [sellOpen, setSellOpen] = useState(false);
  const [session, setSession] = useState(null);

  useEffect(() => {
    function load() {
      fetch("/api/session", { cache: "no-store" })
        .then((response) => response.json())
        .then((payload) => setSession(payload))
        .catch(() => {});
    }
    load();
    window.addEventListener("fwy-session", load);
    return () => window.removeEventListener("fwy-session", load);
  }, []);

  const accountHref = session?.user ? "/account" : session?.seller ? "/sell" : session?.dealer ? "/dealer" : "";
  const loggedIn = Boolean(accountHref);

  if (pathname.startsWith("/admin") || pathname.startsWith("/sell")) return null;

  return (
    <>
      <nav className="mobile-dock" aria-label="Quick navigation">
        {LINKS.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link key={link.href} href={link.href} className={`mobile-dock__link${active ? " is-active" : ""}`}>
              {link.label}
            </Link>
          );
        })}
        {loggedIn ? (
          <Link href={accountHref} className={`mobile-dock__link${pathname.startsWith("/account") || pathname.startsWith("/sell") || pathname.startsWith("/dealer") ? " is-active" : ""}`}>Account</Link>
        ) : (
          <button type="button" className="mobile-dock__link" onClick={() => setLoginOpen(true)}>Login</button>
        )}
        <button type="button" className="mobile-dock__link mobile-dock__link--accent" onClick={() => setSellOpen(true)}>Sell</button>
      </nav>
      <AuthModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      <SellerModal open={sellOpen} onClose={() => setSellOpen(false)} />
    </>
  );
}
