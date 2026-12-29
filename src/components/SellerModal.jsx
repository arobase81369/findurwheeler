"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { SellerAuthForm } from "./SellerAuthForm";
import "./lead-modal.css";

export function SellerModal({ open, onClose, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (open) setMode(initialMode);
  }, [open, initialMode]);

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
      <div className="lead-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="seller-auth-title">
        <div className="lead-modal__header">
          <h2 id="seller-auth-title">{mode === "register" ? "Register to sell" : "Seller login"}</h2>
          <button type="button" className="lead-modal__close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="auth-modal__form">
          <SellerAuthForm mode={mode} onSwitch={setMode} onDone={onClose} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
