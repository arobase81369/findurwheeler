import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { adminGet, adminWrite } from "./admin-api";

const COOKIE = "fwy_seller";

export function digits(value) {
  return String(value || "").replace(/\D/g, "").slice(-10);
}

export function hashPin(pin) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(String(pin), salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPin(pin, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const next = scryptSync(String(pin), salt, 32);
  const prev = Buffer.from(hash, "hex");
  return prev.length === next.length && timingSafeEqual(prev, next);
}

function sellerNotes(notes) {
  try {
    const data = JSON.parse(notes || "");
    if (data?.role === "seller" && data.pin) return data;
  } catch {
    /* not a seller record */
  }
  return null;
}

function profile(row) {
  const name = [row.first_name, row.last_name].filter(Boolean).join(" ").trim();
  return {
    id: Number(row.id),
    name,
    phone: digits(row.phone),
    email: row.email || "",
    city: row.city || "",
    state: row.state || "",
  };
}

async function customersByPhone(phone) {
  const payload = await adminGet(`/users?search=${encodeURIComponent(digits(phone))}&per_page=50`);
  const rows = Array.isArray(payload?.data) ? payload.data : [];
  return rows.filter((row) => digits(row.phone) === digits(phone));
}

export async function registerSeller({ name, phone, pin, city }) {
  const cleanPhone = digits(phone);
  const existing = await customersByPhone(cleanPhone);
  if (existing.some((row) => sellerNotes(row.notes))) {
    const error = new Error("This number is already registered. Please login.");
    error.status = 409;
    throw error;
  }
  const [first, ...rest] = String(name || "").trim().split(/\s+/);
  const body = {
    first_name: first,
    last_name: rest.join(" "),
    phone: cleanPhone,
    city: city || "",
    status: "active",
    notes: JSON.stringify({ role: "seller", pin: hashPin(pin) }),
  };
  const payload = existing[0]
    ? await adminWrite(`/users/${existing[0].id}`, "PATCH", body)
    : await adminWrite("/users", "POST", body);
  return profile(payload.data || { ...body, id: existing[0]?.id });
}

export async function loginSeller({ phone, pin }) {
  const existing = await customersByPhone(phone);
  const row = existing.find((item) => sellerNotes(item.notes));
  const notes = row ? sellerNotes(row.notes) : null;
  if (!row || !notes || !verifyPin(pin, notes.pin)) {
    const error = new Error("Phone number or PIN is incorrect.");
    error.status = 401;
    throw error;
  }
  return profile(row);
}

export async function getSeller() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  try {
    const seller = JSON.parse(decodeURIComponent(raw));
    if (!seller?.phone || !seller?.id) return null;
    return {
      id: Number(seller.id),
      phone: digits(seller.phone),
      name: String(seller.name || ""),
      city: String(seller.city || ""),
      state: String(seller.state || ""),
      email: String(seller.email || ""),
    };
  } catch {
    return null;
  }
}

export function setSellerCookie(response, seller) {
  response.cookies.set(
    COOKIE,
    encodeURIComponent(JSON.stringify({
      id: seller.id,
      phone: seller.phone,
      name: seller.name,
      city: seller.city || "",
      state: seller.state || "",
      email: seller.email || "",
    })),
    { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 },
  );
  return response;
}

export function clearSellerCookie(response) {
  response.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}

function owns(car, seller) {
  return digits(car?.owner_phone) === digits(seller.phone);
}

export async function listOwnedCars(seller) {
  const payload = await adminGet("/used-cars?status=all&per_page=100");
  const rows = Array.isArray(payload?.data) ? payload.data : [];
  return rows.filter((car) => owns(car, seller));
}

export async function ownedCar(seller, id) {
  const payload = await adminGet(`/used-cars/${id}`);
  const car = payload?.data;
  if (!car || !owns(car, seller)) {
    const error = new Error("Listing not found.");
    error.status = 404;
    throw error;
  }
  return car;
}

export function listingBody(input, seller, partial = false) {
  const features = Array.isArray(input.features)
    ? input.features
    : String(input.features || "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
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
  const payload = await adminWrite("/used-cars", "POST", listingBody(input, seller));
  return payload.data;
}

export async function updateOwnedCar(seller, id, input) {
  await ownedCar(seller, id);
  const payload = await adminWrite(`/used-cars/${id}`, "PATCH", listingBody(input, seller, true));
  return payload.data;
}

export async function deleteOwnedCar(seller, id) {
  await ownedCar(seller, id);
  return adminWrite(`/used-cars/${id}`, "DELETE", {});
}

export async function listSellerEnquiries(seller) {
  const cars = await listOwnedCars(seller);
  const ids = new Set(cars.map((car) => String(car.id)));
  const leads = [];
  for (let page = 1; page <= 5; page += 1) {
    const payload = await adminGet(`/leads?per_page=100&page=${page}`);
    const rows = Array.isArray(payload?.data) ? payload.data : [];
    leads.push(...rows);
    if (rows.length < 100) break;
  }
  return leads
    .filter((lead) => {
      const match = String(lead.message || "").match(/\[used-car:(\d+)\]/);
      return match && ids.has(match[1]);
    })
    .map((lead) => ({
      ...lead,
      used_car_id: String(lead.message || "").match(/\[used-car:(\d+)\]/)?.[1] || "",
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
    alerts.push({
      id: "leads",
      tone: "good",
      text: `${fresh.length} new enquir${fresh.length === 1 ? "y" : "ies"} waiting.`,
      href: "/sell/enquiries",
    });
  }
  return alerts;
}
