"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { DealerAuthForm } from "./DealerAuthForm";
import "./lead-modal.css";

export function DealerAccountButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn--secondary btn--sm" onClick={() => setOpen(true)}>Dealer login</button>
      <DealerModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export function DealerModal({ open, onClose }) {
  const [mode, setMode] = useState("login");
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);
  if (!open || !mounted) return null;
  return createPortal(
    <div className="lead-modal" role="presentation">
      <button type="button" className="lead-modal__backdrop" aria-label="Close" onClick={onClose} />
      <div className="lead-modal__dialog" role="dialog" aria-modal="true">
        <div className="lead-modal__header">
          <h2>{mode === "register" ? "Register dealership" : "Dealer login"}</h2>
          <button type="button" className="lead-modal__close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="auth-modal__form">
          <DealerAuthForm mode={mode} onSwitch={setMode} onDone={onClose} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
