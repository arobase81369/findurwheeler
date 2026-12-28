import { apiKey } from "./admin";

const API_BASE =
  process.env.FWY_API_BASE_URL ?? "https://arobasedesigns.in/wp-json/fwy/v1";

export async function adminGet(path) {
  const key = apiKey();
  if (!key) {
    const error = new Error("FWY_API_KEY is not set.");
    error.status = 503;
    throw error;
  }
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: "application/json", "X-FWY-API-KEY": key },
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

export async function getAdminLeads() {
  const payload = await adminGet("/leads");
  const rows = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : [];
  return rows;
}
