"use client";

import { useState } from "react";
import { AuthModal } from "./AuthModal";

export function SellButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="site-header__sell" onClick={() => setOpen(true)}>Sell</button>
      <AuthModal open={open} onClose={() => setOpen(false)} initial="seller" sellerMode="register" />
    </>
  );
}
