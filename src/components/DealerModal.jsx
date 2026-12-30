"use client";

import { useState } from "react";
import { AuthModal } from "./AuthModal";

export function DealerAccountButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn--secondary btn--sm" onClick={() => setOpen(true)}>Dealer login</button>
      <AuthModal open={open} onClose={() => setOpen(false)} initial="dealer" />
    </>
  );
}
