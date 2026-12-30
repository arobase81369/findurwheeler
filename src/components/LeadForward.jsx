"use client";

import { useState } from "react";

export function LeadForward({ id, dealers, current }) {
  const [picked, setPicked] = useState(current ? [String(current)] : []);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function toggle(value) {
    setPicked((list) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]));
  }

  async function send() {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/leads/forward", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, dealerIds: picked }),
      });
      const payload = await response.json();
      setMessage(response.ok ? `Forwarded to ${picked.length} dealer${picked.length === 1 ? "" : "s"}.` : payload.message || "Could not forward.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="lead-forward">
      <p className="field__label">Forward to dealers</p>
      <div className="lead-forward__list">
        {dealers.map((dealer) => {
          const value = String(dealer.id);
          return (
            <label key={dealer.id}>
              <input type="checkbox" checked={picked.includes(value)} onChange={() => toggle(value)} />
              <span>{dealer.dealer_name || dealer.name}{dealer.city ? ` · ${dealer.city}` : ""}</span>
            </label>
          );
        })}
      </div>
      <button type="button" className="btn btn--secondary btn--sm" disabled={saving || !picked.length} onClick={send}>
        {saving ? "Forwarding…" : "Forward"}
      </button>
      {message ? <p className="section-header__text">{message}</p> : null}
    </div>
  );
}
