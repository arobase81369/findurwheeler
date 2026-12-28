"use client";

import { useRouter } from "next/navigation";

const STATUSES = ["", "new", "contacted", "qualified", "converted", "lost", "closed"];

export function LeadFilters({ status = "", source = "" }) {
  const router = useRouter();

  function apply(next) {
    const params = new URLSearchParams();
    if (next.status) params.set("status", next.status);
    if (next.source) params.set("source", next.source);
    const query = params.toString();
    router.push(query ? `/admin/leads?${query}` : "/admin/leads");
  }

  return (
    <form className="dealer-filters" onSubmit={(event) => event.preventDefault()}>
      <label className="field">
        <span className="field__label">Status</span>
        <select
          className="field__control"
          value={status}
          onChange={(event) => apply({ status: event.target.value, source })}
        >
          {STATUSES.map((item) => (
            <option key={item || "all"} value={item}>{item || "All statuses"}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span className="field__label">Source</span>
        <input
          className="field__control"
          defaultValue={source}
          placeholder="website, admin…"
          onBlur={(event) => apply({ status, source: event.target.value.trim() })}
        />
      </label>
    </form>
  );
}
