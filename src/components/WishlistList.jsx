"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readWishlist } from "./WishlistButton";

export function WishlistList() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    setItems(readWishlist());
  }, []);

  if (!items.length) return <p className="section-header__text">No saved cars yet. Use Wishlist on a car to keep it here.</p>;

  return (
    <ul className="account-list">
      {items.map((item) => (
        <li key={item.slug}>
          <Link href={`/cars/${item.slug}`}>{item.title}</Link>
          {item.price ? <span>{item.price}</span> : null}
        </li>
      ))}
    </ul>
  );
}
