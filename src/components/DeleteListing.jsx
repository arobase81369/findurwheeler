"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteListing({ id }) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function remove() {
    if (!window.confirm("Delete this listing?")) return;
    const response = await fetch(`/api/seller/cars/${id}`, { method: "DELETE" });
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.message || "Could not delete.");
      return;
    }
    router.push("/sell/cars");
    router.refresh();
  }

  return (
    <div className="seller-delete">
      <button type="button" className="btn btn--secondary btn--sm" onClick={remove}>Delete listing</button>
      {message ? <p className="lead-form__status is-error">{message}</p> : null}
    </div>
  );
}
