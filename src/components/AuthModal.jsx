"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AuthGate } from "./AuthGate";
import "./lead-modal.css";

export function AuthModal({ open, onClose, initial = "user", sellerMode = "login", dealerMode = "login" }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  return createPortal(
    <div className="lead-modal" role="presentation">
      <button type="button" className="lead-modal__backdrop" aria-label="Close" onClick={onClose} />
      <div className="lead-modal__dialog lead-modal__dialog--gate" role="dialog" aria-modal="true" aria-label="Login">
        <button type="button" className="lead-modal__close gate__close" onClick={onClose} aria-label="Close">×</button>
        <AuthGate initial={initial} sellerMode={sellerMode} dealerMode={dealerMode} onDone={onClose} />
      </div>
    </div>,
    document.body,
  );
}
