"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LeadFollowUp({ id, followUpAt, assignedTo }) {
  const router = useRouter();
  const [follow, setFollow] = useState(followUpAt ? String(followUpAt).slice(0, 16) : "");
  const [assigned, setAssigned] = useState(assignedTo ?? "");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          follow_up_at: follow || null,
          assigned_to: assigned === "" ? null : Number(assigned),
        }),
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-follow">
      <input className="field__control" type="datetime-local" value={follow} onChange={(e) => setFollow(e.target.value)} aria-label="Follow up" />
      <input className="field__control" type="number" min="0" placeholder="Assignee id" value={assigned} onChange={(e) => setAssigned(e.target.value)} aria-label="Assigned to" />
      <button type="button" className="btn btn--secondary btn--sm" onClick={save} disabled={saving}>{saving ? "…" : "Save"}</button>
    </div>
  );
}
