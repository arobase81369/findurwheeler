"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LeadFollowUp } from "./LeadFollowUp";
import { LeadStatusSelect } from "./LeadStatusSelect";

const STATUSES = ["new", "contacted", "qualified", "converted", "lost", "closed"];

export function LeadTable({ leads, dealers }) {
  const router = useRouter();
  const [selected, setSelected] = useState([]);
  const [status, setStatus] = useState("contacted");
  const [dealerIds, setDealerIds] = useState([]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const names = new Map(dealers.map((dealer) => [String(dealer.id), dealer.dealer_name || dealer.name]));

  function toggle(id) {
    setSelected((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]));
  }

  function toggleDealer(id) {
    setDealerIds((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]));
  }

  async function run(body) {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/leads/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selected, ...body }),
      });
      const payload = await response.json();
      setMessage(response.ok ? "Updated." : payload.message || "Could not update.");
      if (response.ok) {
        setSelected([]);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="lead-bulk">
        <strong>{selected.length} selected</strong>
        <select className="field__control" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Bulk status">
          {STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <button type="button" className="btn btn--secondary btn--sm" disabled={saving || !selected.length} onClick={() => run({ lead_status: status })}>Apply status</button>
        <details className="lead-bulk__dealers">
          <summary>Dealers ({dealerIds.length})</summary>
          <div className="lead-forward__list">
            {dealers.map((dealer) => (
              <label key={dealer.id}>
                <input type="checkbox" checked={dealerIds.includes(dealer.id)} onChange={() => toggleDealer(dealer.id)} />
                <span>{dealer.dealer_name || dealer.name}{dealer.city ? ` · ${dealer.city}` : ""}</span>
              </label>
            ))}
          </div>
        </details>
        <button type="button" className="btn btn--primary btn--sm" disabled={saving || !selected.length || !dealerIds.length} onClick={() => run({ dealerIds })}>Forward selected</button>
        {message ? <span>{message}</span> : null}
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>
                <input type="checkbox" aria-label="Select all leads" checked={leads.length > 0 && selected.length === leads.length} onChange={(event) => setSelected(event.target.checked ? leads.map((lead) => lead.id) : [])} />
              </th>
              <th>Name</th>
              <th>Type</th>
              <th>Phone</th>
              <th>Car</th>
              <th>City</th>
              <th>Dealer</th>
              <th>Status</th>
              <th>Follow-up</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((row) => (
              <tr key={row.id}>
                <td><input type="checkbox" aria-label={`Select ${row.customer_name || "lead"}`} checked={selected.includes(row.id)} onChange={() => toggle(row.id)} /></td>
                <td>{row.customer_name || "—"}</td>
                <td>{row.lead_type || "—"}</td>
                <td>{row.phone || "—"}</td>
                <td>{row.car_name || row.brand_name || "—"}</td>
                <td>{row.city || "—"}</td>
                <td>{names.get(String(row.dealer_id)) || (row.dealer_id ? `#${row.dealer_id}` : "—")}</td>
                <td><LeadStatusSelect id={row.id} status={row.lead_status || row.status} /></td>
                <td><LeadFollowUp id={row.id} followUpAt={row.follow_up_at} assignedTo={row.assigned_to} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
