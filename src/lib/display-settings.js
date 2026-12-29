import { adminGet, adminWrite } from "./admin-api";

const EMAIL = "display-settings@findurwheeler.local";

export const DISPLAY_SORTS = [
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "newest", label: "Newest first" },
  { value: "name_asc", label: "Name A to Z" },
];

const DEFAULTS = { sort: "price_asc", featured: [] };

let cache = { at: 0, value: null };

function normalize(raw) {
  let parsed = raw;
  if (typeof raw === "string") {
    try { parsed = JSON.parse(raw); } catch { parsed = null; }
  }
  const sort = DISPLAY_SORTS.some((item) => item.value === parsed?.sort) ? parsed.sort : DEFAULTS.sort;
  const featured = Array.isArray(parsed?.featured)
    ? parsed.featured.map((slug) => String(slug).trim()).filter(Boolean).slice(0, 12)
    : [];
  return { sort, featured };
}

export async function getDisplaySettings() {
  if (cache.value && Date.now() - cache.at < 60_000) return cache.value;
  try {
    const payload = await adminGet(`/users?search=${encodeURIComponent(EMAIL)}&per_page=20`);
    const rows = Array.isArray(payload?.data) ? payload.data : [];
    const row = rows.find((item) => item.email === EMAIL);
    let notes = row?.notes;
    if (row?.id && !notes) {
      const full = await adminGet(`/users/${row.id}`);
      notes = full?.data?.notes || full?.notes;
    }
    const value = { ...normalize(notes), id: row?.id || null };
    cache = { at: Date.now(), value };
    return value;
  } catch {
    return { ...DEFAULTS, id: null };
  }
}

export async function saveDisplaySettings({ sort, featured }) {
  const clean = normalize({ sort, featured });
  const notes = JSON.stringify(clean);
  const current = await getDisplaySettings();
  if (current.id) {
    await adminWrite(`/users/${current.id}`, "PATCH", { notes, status: "inactive", email: EMAIL });
  } else {
    await adminWrite("/users", "POST", {
      first_name: "Display",
      last_name: "Settings",
      email: EMAIL,
      phone: "9000000001",
      status: "inactive",
      notes,
    });
  }
  cache = { at: 0, value: null };
  return getDisplaySettings();
}

export function orderCars(cars, sort) {
  const price = (car) => car.priceMin ?? car.priceMax ?? Number.POSITIVE_INFINITY;
  const list = [...(cars || [])];
  if (sort === "price_desc") list.sort((a, b) => (b.priceMax ?? b.priceMin ?? 0) - (a.priceMax ?? a.priceMin ?? 0));
  else if (sort === "name_asc") list.sort((a, b) => String(a.title).localeCompare(String(b.title)));
  else if (sort === "newest") list.sort((a, b) => String(b.modelYear || "").localeCompare(String(a.modelYear || "")));
  else list.sort((a, b) => price(a) - price(b));
  return list;
}

export function pickFeatured(cars, slugs) {
  const bySlug = new Map((cars || []).map((car) => [car.slug, car]));
  return (slugs || []).map((slug) => bySlug.get(slug)).filter(Boolean);
}
