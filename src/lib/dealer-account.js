import { cookies } from "next/headers";
import { adminWrite } from "./admin-api";

const API_BASE = process.env.FWY_API_BASE_URL ?? "https://arobasedesigns.in/wp-json/fwy/v1";
const TOKEN = "fwy_dealer_token";
const PROFILE = "fwy_dealer";

async function wp(path, { method = "GET", body, token } = {}) {
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload?.message || "Request failed.");
    error.status = response.status;
    throw error;
  }
  return payload;
}

function profileOf(row = {}) {
  return {
    id: Number(row.id),
    name: row.dealer_name || row.name || "",
    email: row.email || "",
    phone: row.phone || "",
    city: row.city || "",
    state: row.state || "",
    contact_person: row.contact_person || "",
    address: row.address || row.address_line1 || "",
    pincode: row.pincode || row.postal_code || "",
    brands: Array.isArray(row.brands) ? row.brands.join(", ") : row.brands || "",
    website_url: row.website_url || "",
  };
}

export async function registerDealer(input) {
  await wp("/dealers/register", { method: "POST", body: input });
  const session = await loginDealer({ email: input.email, password: input.password });
  const brands = Array.isArray(input.brands) ? input.brands.filter(Boolean) : [];
  if (session.dealer?.id && brands.length) {
    try {
      await adminWrite(`/dealers/${session.dealer.id}`, "PATCH", { brands, status: "active" });
      session.dealer.brands = brands.join(", ");
    } catch {
      /* Registration succeeded. Brand is saved when the admin key is set. */
    }
  }
  return session;
}

export async function loginDealer({ email, password }) {
  const payload = await wp("/dealers/login", { method: "POST", body: { email, password } });
  return { token: payload.token, dealer: profileOf(payload.data || {}) };
}

export async function getDealerToken() {
  return (await cookies()).get(TOKEN)?.value || "";
}

export async function getDealer() {
  const raw = (await cookies()).get(PROFILE)?.value;
  if (!raw || !(await getDealerToken())) return null;
  try {
    const dealer = JSON.parse(decodeURIComponent(raw));
    return dealer?.id ? dealer : null;
  } catch {
    return null;
  }
}

export function setDealerCookie(response, { token, dealer }) {
  const options = { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 };
  response.cookies.set(TOKEN, token, options);
  response.cookies.set(PROFILE, encodeURIComponent(JSON.stringify(dealer)), options);
  return response;
}

export async function clearDealerCookie(response) {
  const token = await getDealerToken();
  if (token) await wp("/dealers/logout", { method: "POST", token }).catch(() => {});
  response.cookies.set(TOKEN, "", { path: "/", maxAge: 0 });
  response.cookies.set(PROFILE, "", { path: "/", maxAge: 0 });
  return response;
}

async function authed(path, options = {}) {
  const token = await getDealerToken();
  if (!token) {
    const error = new Error("Login required.");
    error.status = 401;
    throw error;
  }
  return wp(path, { ...options, token });
}

export async function dealerLeads() {
  const payload = await authed("/dealers/me/leads?per_page=100");
  return Array.isArray(payload?.data) ? payload.data : [];
}

export async function updateDealerProfile(body) {
  const allowed = ["dealer_name", "contact_person", "phone", "city", "state", "website_url", "description"];
  const mine = {};
  for (const key of allowed) if (body[key] != null && body[key] !== "") mine[key] = body[key];
  const payload = await authed("/dealers/me", { method: "PATCH", body: mine });
  return profileOf({ ...(payload.data || {}), ...body, brands: body.brands });
}
