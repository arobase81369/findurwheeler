import { cookies } from "next/headers";
import { adminGet } from "./admin-api";

const API_BASE = process.env.FWY_API_BASE_URL ?? "https://arobasedesigns.in/wp-json/fwy/v1";
const TOKEN = "fwy_seller_token";
const PROFILE = "fwy_seller";

export function digits(value) {
  return String(value || "").replace(/\D/g, "").slice(-10);
}

async function wp(path, { method = "GET", body, form, token } = {}) {
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  let payloadBody;
  if (form) payloadBody = form;
  else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payloadBody = JSON.stringify(body);
  }
  const response = await fetch(`${API_BASE}${path}`, { method, headers, body: payloadBody, cache: "no-store" });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload?.message || "Request failed.");
    error.status = response.status;
    throw error;
  }
  return payload;
}

function profileOf(row) {
  return {
    id: Number(row.id),
    name: row.name || "",
    email: row.email || "",
    phone: digits(row.phone),
    city: row.city || "",
    state: row.state || "",
  };
}

export async function registerSeller(input) {
  await wp("/sellers/register", { method: "POST", body: input });
  return loginSeller({ email: input.email, password: input.password });
}

export async function loginSeller({ email, password }) {
  const payload = await wp("/sellers/login", { method: "POST", body: { email, password } });
  return { token: payload.token, seller: profileOf(payload.data || {}) };
}

export async function getSellerToken() {
  return (await cookies()).get(TOKEN)?.value || "";
}

export async function getSeller() {
  const raw = (await cookies()).get(PROFILE)?.value;
  if (!raw || !(await getSellerToken())) return null;
  try {
    const seller = JSON.parse(decodeURIComponent(raw));
    if (!seller?.id) return null;
    return seller;
  } catch {
    return null;
  }
}

export function setSellerCookie(response, { token, seller }) {
  const options = { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 };
  response.cookies.set(TOKEN, token, options);
  response.cookies.set(PROFILE, encodeURIComponent(JSON.stringify(seller)), options);
  return response;
}

export async function clearSellerCookie(response) {
  const token = await getSellerToken();
  if (token) {
    await wp("/sellers/logout", { method: "POST", token }).catch(() => {});
  }
  response.cookies.set(TOKEN, "", { path: "/", maxAge: 0 });
  response.cookies.set(PROFILE, "", { path: "/", maxAge: 0 });
  return response;
}

async function authed(path, options = {}) {
  const token = await getSellerToken();
  if (!token) {
    const error = new Error("Login required.");
    error.status = 401;
    throw error;
  }
  return wp(path, { ...options, token });
}

export async function listOwnedCars() {
  const payload = await authed("/sellers/me/used-cars?per_page=100");
  return Array.isArray(payload?.data) ? payload.data : [];
}

export async function ownedCar(id) {
  const cars = await listOwnedCars();
  const car = cars.find((item) => String(item.id) === String(id));
  if (!car) {
    const error = new Error("Listing not found.");
    error.status = 404;
    throw error;
  }
  return car;
}

export function listingBody(input, seller, partial = false) {
  const features = Array.isArray(input.features)
    ? input.features
    : String(input.features || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const data = {
    title: String(input.title || "").trim(),
    description: String(input.description || "").trim(),
    price: input.price === "" || input.price == null ? "" : Number(input.price),
    year: input.year ? Number(input.year) : "",
    mileage: input.mileage === "" || input.mileage == null ? "" : Number(input.mileage),
    fuel_type: input.fuel_type || "",
    transmission: input.transmission || "",
    body_type: input.body_type || "",
    color: input.color || "",
    condition: input.condition || "",
    status: input.status || "draft",
    city: input.city || seller.city || "",
    state: input.state || seller.state || "",
    location_text: input.location_text || "",
    features,
    owner_name: input.owner_name || seller.name,
    owner_phone: seller.phone,
    owner_email: input.owner_email || seller.email || "",
    owner_city: input.owner_city || input.city || seller.city || "",
    owner_state: input.owner_state || input.state || seller.state || "",
  };
  if (!partial && data.title.length < 3) {
    const error = new Error("Enter the car title.");
    error.status = 400;
    throw error;
  }
  return data;
}

export async function createOwnedCar(seller, input) {
  const payload = await authed("/used-cars", { method: "POST", body: listingBody(input, seller) });
  return payload.data;
}

export async function updateOwnedCar(seller, id, input) {
  await ownedCar(id);
  const payload = await authed(`/used-cars/${id}`, { method: "PATCH", body: listingBody(input, seller, true) });
  return payload.data;
}

export async function deleteOwnedCar(id) {
  await ownedCar(id);
  return authed(`/used-cars/${id}`, { method: "DELETE" });
}

export async function uploadOwnedImage(id, form) {
  await ownedCar(id);
  const payload = await authed(`/used-cars/${id}/images`, { method: "POST", form });
  return payload.data;
}

export async function deleteOwnedImage(id, imageId) {
  await ownedCar(id);
  return authed(`/used-cars/${id}/images/${imageId}`, { method: "DELETE" });
}

export async function listSellerEnquiries() {
  const cars = await listOwnedCars();
  const ids = new Set(cars.map((car) => String(car.id)));
  let leads = [];
  try {
    for (let page = 1; page <= 3; page += 1) {
      const payload = await adminGet(`/leads?per_page=100&page=${page}`);
      const rows = Array.isArray(payload?.data) ? payload.data : [];
      leads.push(...rows);
      if (rows.length < 100) break;
    }
  } catch {
    return [];
  }
  return leads
    .filter((lead) => {
      const match = String(lead.message || "").match(/\[used-car:(\d+)\]/);
      return match && ids.has(match[1]);
    })
    .map((lead) => ({
      ...lead,
      message: String(lead.message || "").replace(/\[used-car:\d+\]\n?/, "").trim(),
    }));
}

export function buildAlerts(cars, enquiries) {
  const alerts = [];
  for (const car of cars) {
    const photos = car.images?.length || car.primary_image;
    if (!photos) alerts.push({ id: `photo-${car.id}`, tone: "warn", text: `${car.title} has no photos.`, href: `/sell/cars/${car.id}` });
    if (car.status === "draft") alerts.push({ id: `draft-${car.id}`, tone: "info", text: `${car.title} is still a draft.`, href: `/sell/cars/${car.id}` });
    if (!Number(car.price)) alerts.push({ id: `price-${car.id}`, tone: "warn", text: `${car.title} has no price.`, href: `/sell/cars/${car.id}` });
  }
  const fresh = enquiries.filter((lead) => (lead.lead_status || "new") === "new");
  if (fresh.length) {
    alerts.push({ id: "leads", tone: "good", text: `${fresh.length} new enquir${fresh.length === 1 ? "y" : "ies"} waiting.`, href: "/sell/enquiries" });
  }
  return alerts;
}
