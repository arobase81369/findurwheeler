"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { LeadModal } from "./LeadModal";

const LINKS = [
  { href: "/cars", label: "Cars" },
  { href: "/brands", label: "Brands" },
  { href: "/compare", label: "Compare" },
  { href: "/dealers", label: "Dealers" },
];

export function MobileDock() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  if (pathname.startsWith("/admin")) return null;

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
        <button type="button" className="mobile-dock__link mobile-dock__link--accent" onClick={() => setOpen(true)}>
          Enquire
        </button>
      </nav>
      <LeadModal open={open} onClose={close} type="callback" source="mobile_dock" />
    </>
  );
}
