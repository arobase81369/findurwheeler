import { apiKey } from "./admin";

const API_BASE =
  process.env.FWY_API_BASE_URL ?? "https://arobasedesigns.in/wp-json/fwy/v1";

export const LEAD_STATUSES = ["new", "contacted", "qualified", "converted", "lost", "closed"];

function headers(json = false) {
  const key = apiKey();
  if (!key) {
    const error = new Error("FWY_API_KEY is not set.");
    error.status = 503;
    throw error;
  }
  const out = { Accept: "application/json", "X-FWY-API-KEY": key };
  if (json) out["Content-Type"] = "application/json";
  return out;
}

async function adminFetch(path, options = {}) {
  const { revalidate, ...rest } = options;
  const init = {
    ...rest,
    headers: { ...headers(Boolean(options.body)), ...(options.headers || {}) },
  };
  if (revalidate) init.next = { revalidate };
  else init.cache = "no-store";
  const response = await fetch(`${API_BASE}${path}`, init);
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload?.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

export async function adminGet(path, options = {}) {
  return adminFetch(path, options);
}

export async function getAdminLeads(query = "") {
  const payload = await adminGet(`/leads${query}`);
  return Array.isArray(payload?.data) ? payload.data : [];
}

export async function getDashboard() {
  return adminGet("/dashboard");
}

export async function updateLead(id, body) {
  return adminFetch(`/leads/${id}`, { method: "PATCH", body: JSON.stringify(body) });
}

export async function adminWrite(path, method, body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: headers(true),
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload?.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

export async function getAdminUsers() {
  const payload = await adminGet("/users");
  return Array.isArray(payload?.data) ? payload.data : [];
}

export async function createDealer(body) {
  return adminWrite("/dealers", "POST", body);
}

export async function updateDealer(id, body) {
  return adminWrite(`/dealers/${id}`, "PATCH", body);
}

export async function deleteDealer(id) {
  const response = await fetch(`${API_BASE}/dealers/${id}`, {
    method: "DELETE",
    headers: headers(false),
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload?.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

