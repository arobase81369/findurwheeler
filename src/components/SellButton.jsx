"use client";

import { useState } from "react";
import { SellerModal } from "./SellerModal";

export function SellButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="site-header__sell" onClick={() => setOpen(true)}>Sell</button>
      <SellerModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
