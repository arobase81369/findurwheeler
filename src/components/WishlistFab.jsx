"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { readWishlist } from "./WishlistButton";

export function WishlistFab() {
  const pathname = usePathname() || "/";
  const [count, setCount] = useState(0);

  useEffect(() => {
    function refresh() {
      setCount(readWishlist().length);
    }
    refresh();
    window.addEventListener("fwy-wishlist", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("fwy-wishlist", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [pathname]);

  if (pathname.startsWith("/admin") || pathname.startsWith("/wishlist")) return null;

  return (
    <Link href="/wishlist" className="wish-fab" aria-label={`Wishlist${count ? `, ${count} saved` : ""}`}>
      <Icon name="heart" size={18} />
      <span>Wishlist</span>
      {count ? <span className="wish-fab__count">{count}</span> : null}
    </Link>
  );
}
