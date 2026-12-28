"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = ["new", "contacted", "qualified", "converted", "lost", "closed"];

export function LeadStatusSelect({ id, status }) {
  const router = useRouter();
  const [value, setValue] = useState(status || "new");
  const [saving, setSaving] = useState(false);

  async function onChange(event) {
    const next = event.target.value;
    setValue(next);
    setSaving(true);
    try {
      const response = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead_status: next }),
      });
      if (!response.ok) setValue(status || "new");
      else router.refresh();
    } catch {
      setValue(status || "new");
    } finally {
      setSaving(false);
    }
  }

  return (
    <select className="field__control" value={value} onChange={onChange} disabled={saving} aria-label="Lead status">
      {STATUSES.map((item) => (
        <option key={item} value={item}>{item}</option>
      ))}
    </select>
  );
}
