"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";

const KEY = "fwy-wishlist";

export function readWishlist() {
  try {
    const rows = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

export function WishlistButton({ car, className = "" }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(readWishlist().some((item) => item.slug === car.slug));
  }, [car.slug]);

  function toggle(event) {
    event.preventDefault();
    event.stopPropagation();
    const current = readWishlist().filter((item) => item.slug !== car.slug);
    const next = saved ? current : [{ slug: car.slug, title: car.title, price: car.priceLabel || "", image: car.image || "" }, ...current];
    localStorage.setItem(KEY, JSON.stringify(next.slice(0, 30)));
    setSaved(!saved);
    window.dispatchEvent(new Event("fwy-wishlist"));
  }

  return (
    <button type="button" className={`wish-btn${saved ? " is-saved" : ""} ${className}`} aria-pressed={saved} onClick={toggle}>
      <Icon name="heart" size={16} />
      <span>{saved ? "Saved" : "Wishlist"}</span>
    </button>
  );
}
