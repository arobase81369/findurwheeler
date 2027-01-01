/**
 * Dealers from the public WordPress API:
 *   GET {FWY_API_BASE_URL}/dealers
 */

import { apiGet } from "./api.js";
import { memo } from "./memory-cache.js";

/**
 * @typedef {{
 *   id: string,
 *   name: string,
 *   slug: string,
 *   city: string | null,
 *   state: string | null,
 *   phone: string | null,
 *   email: string | null,
 *   brands: string[],
 *   dealerType: string | null,
 *   status: string | null,
 *   latitude: number | null,
 *   longitude: number | null,
 *   address: string | null,
 *   pincode: string | null,
 * }} Dealer
 */

function parseBrands(raw) {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch {
      /* not JSON */
    }
    return raw ? [raw] : [];
  }
  return [];
}

function toCoord(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** @param {any} row @returns {Dealer} */
export function toDealer(row) {
  const name = String(row?.name ?? row?.dealer_name ?? "").trim();
  return {
    id: String(row?.id ?? ""),
    name,
    slug: String(row?.slug ?? ""),
    city: row?.city ? String(row.city) : null,
    state: row?.state ? String(row.state) : null,
    phone: row?.phone ? String(row.phone) : null,
    email: row?.email ? String(row.email) : null,
    brands: parseBrands(row?.brands),
    dealerType: row?.dealer_type ? String(row.dealer_type) : null,
    status: row?.status ? String(row.status) : null,
    latitude: toCoord(row?.latitude),
    longitude: toCoord(row?.longitude),
    address: row?.address || row?.address_line1 || null,
    pincode: row?.pincode || row?.postal_code || null,
  };
}

/**
 * @returns {Promise<Dealer[]>}
 */
const loadDealers = memo(10 * 60 * 1000);

export async function getDealers() {
  return loadDealers(async () => {
    const rows = [];
    for (let page = 1; page <= 5; page += 1) {
      const payload = await apiGet(`/dealers?per_page=100&page=${page}`, { revalidate: 600 });
      const batch = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : [];
      rows.push(...batch);
      const pages = Number(payload?.pagination?.pages || 1);
      if (page >= pages || batch.length < 100) break;
    }
    return rows.map(toDealer).filter((d) => d.id && d.name && d.status !== "inactive");
  });
}

/**
 * @param {{ city?: string, state?: string, brand?: string }} [filters]
 * @returns {Promise<Dealer[]>}
 */
export async function getDealersFiltered(filters = {}) {
  const dealers = await getDealers();
  const city = filters.city?.trim().toLowerCase();
  const state = filters.state?.trim().toLowerCase();
  const brand = filters.brand?.trim().toLowerCase();

  return dealers.filter((d) => {
    if (city && !(d.city || "").toLowerCase().includes(city)) return false;
    if (state && !(d.state || "").toLowerCase().includes(state)) return false;
    if (brand && !d.brands.some((b) => b.toLowerCase().includes(brand))) return false;
    return true;
  });
}
