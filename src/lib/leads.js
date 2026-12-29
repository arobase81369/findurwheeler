/**
 * Lead helpers aligned with the live WordPress public API:
 *   POST {FWY_API_BASE_URL}/leads/generate
 *
 * Payload fields (as confirmed against the plugin / Postman):
 *   customer_name, email, phone, alternate_phone?,
 *   lead_type, car_id?, car_name?, brand_name?,
 *   variant_id?, variant_name?, dealer_id?,
 *   message?, city?, state?, source?, status?
 *
 * Lead list/admin routes require X-FWY-API-KEY; generate is public.
 */

export const LEAD_TYPES = ["contact", "best_price", "callback", "test_drive", "dealer"];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s\-()]{8,20}$/;

export const LEAD_TYPE_LABELS = {
  contact: "General enquiry",
  best_price: "Get best price",
  callback: "Request a callback",
  test_drive: "Book a test drive",
  dealer: "Dealer enquiry",
};

/**
 * Validate browser/form body and map to the WordPress generate payload.
 * @param {unknown} body
 * @returns {{ ok: true, data: object, spam?: boolean } | { ok: false, message: string }}
 */
export function parseLeadBody(body) {
  if (!body || typeof body !== "object") {
    return { ok: false, message: "Invalid request." };
  }

  // Honeypot — bots often fill hidden website fields
  const honeypot = String(body.website ?? body.company_url ?? "").trim();
  if (honeypot) {
    return { ok: true, spam: true, data: {} };
  }

  const lead_type = String(body.lead_type ?? body.type ?? "contact").trim().toLowerCase();
  if (!LEAD_TYPES.includes(lead_type)) {
    return { ok: false, message: "Unknown enquiry type." };
  }

  const customer_name = String(body.customer_name ?? body.name ?? "").trim().slice(0, 120);
  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 254);
  const phone = String(body.phone ?? "").trim().slice(0, 30);
  const alternate_phone = String(body.alternate_phone ?? "").trim().slice(0, 30);
  const message = String(body.message ?? "").trim().slice(0, 2000);
  const city = String(body.city ?? "").trim().slice(0, 80);
  const state = String(body.state ?? "").trim().slice(0, 80);
  const source = String(body.source ?? "website").trim().slice(0, 80) || "website";
  const status = String(body.status ?? "new").trim().slice(0, 40) || "new";

  const car_name = body.car_name ?? body.carTitle ?? null;
  const brand_name = body.brand_name ?? body.brand ?? null;
  const variant_name = body.variant_name ?? null;

  const car_id = toOptionalId(body.car_id ?? body.carId);
  const variant_id = toOptionalId(body.variant_id ?? body.variantId);
  const dealer_id = toOptionalId(body.dealer_id ?? body.dealerId);

  if (customer_name.length < 2) {
    return { ok: false, message: "Please enter your name." };
  }
  if (!phone || !PHONE_RE.test(phone)) {
    return { ok: false, message: "Please enter a valid phone number." };
  }
  const safeEmail = EMAIL_RE.test(email) ? email : `${phone.replace(/\D/g, "") || "enquiry"}@findurwheeler.com`;
  if (alternate_phone && !PHONE_RE.test(alternate_phone)) {
    return { ok: false, message: "Please enter a valid alternate phone number." };
  }

  /** @type {Record<string, unknown>} */
  const data = {
    customer_name,
    email: safeEmail,
    phone,
    lead_type,
    source,
    status,
  };

  if (alternate_phone) data.alternate_phone = alternate_phone;
  if (message) data.message = message;
  if (city) data.city = city;
  if (state) data.state = state;
  if (car_id != null) data.car_id = car_id;
  if (car_name) data.car_name = String(car_name).trim().slice(0, 200);
  if (brand_name) data.brand_name = String(brand_name).trim().slice(0, 100);
  if (variant_id != null) data.variant_id = variant_id;
  if (variant_name) data.variant_name = String(variant_name).trim().slice(0, 200);
  if (dealer_id != null) data.dealer_id = dealer_id;

  return { ok: true, spam: false, data };
}

/** @param {unknown} value */
function toOptionalId(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  if (Number.isFinite(n) && n > 0) return n;
  // keep string ids if the API accepts them
  const s = String(value).trim();
  return s ? s : null;
}
