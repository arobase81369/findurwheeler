"use client";

import { usePathname } from "next/navigation";
import { CompareBar } from "./CompareBar";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MobileDock } from "./MobileDock";
import { WishlistFab } from "./WishlistFab";

export function SiteChrome({ children }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) {
    return <main id="main" className="admin-root">{children}</main>;
  }
  return (
    <>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <CompareBar />
      <MobileDock />
      <WishlistFab />
    </>
  );
}
