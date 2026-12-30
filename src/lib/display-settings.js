import { adminGet, adminWrite } from "./admin-api";

const EMAIL = "display-settings@findurwheeler.local";

export const DISPLAY_SORTS = [
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "newest", label: "Newest first" },
  { value: "name_asc", label: "Name A to Z" },
];

export const DEMO_BANNERS = [
  { id: "demo-compare", title: "Compare cars side by side", text: "Price, mileage and fuel in one view.", href: "/compare", image: "/banners/ad-compare.jpg", active: true },
  { id: "demo-emi", title: "See the price before you visit", text: "Browse new cars and estimate the monthly EMI.", href: "/cars", image: "/banners/ad-emi.jpg", active: true },
  { id: "demo-dealers", title: "Find a dealer near you", text: "Send an enquiry to a showroom in your city.", href: "/dealers", image: "/banners/ad-dealers.jpg", active: true },
];

const DEFAULTS = {
  sort: "price_asc",
  featured: [],
  hero: [],
  banners: [],
  seo: { title: "", description: "", keywords: "" },
};

let cache = { at: 0, value: null };

function slugList(value, max) {
  const list = Array.isArray(value) ? value : String(value || "").split(/[\s,]+/);
  return [...new Set(list.map((slug) => String(slug).trim()).filter(Boolean))].slice(0, max);
}

function cleanBanners(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item, index) => ({
      id: String(item?.id || index + 1),
      title: String(item?.title || "").trim().slice(0, 80),
      text: String(item?.text || "").trim().slice(0, 180),
      href: String(item?.href || "").trim().slice(0, 300),
      image: String(item?.image || "").trim().slice(0, 400),
      active: item?.active !== false,
    }))
    .filter((item) => item.title || item.image)
    .slice(0, 6);
}

function normalize(raw) {
  let parsed = raw;
  if (typeof raw === "string") {
    try { parsed = JSON.parse(raw); } catch { parsed = null; }
  }
  const sort = DISPLAY_SORTS.some((item) => item.value === parsed?.sort) ? parsed.sort : DEFAULTS.sort;
  return {
    sort,
    featured: slugList(parsed?.featured, 12),
    hero: slugList(parsed?.hero, 8),
    banners: cleanBanners(parsed?.banners).length ? cleanBanners(parsed?.banners) : DEMO_BANNERS,
    seo: {
      title: String(parsed?.seo?.title || "").trim().slice(0, 70),
      description: String(parsed?.seo?.description || "").trim().slice(0, 180),
      keywords: String(parsed?.seo?.keywords || "").trim().slice(0, 240),
    },
  };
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

export async function saveDisplaySettings(input) {
  const current = await getDisplaySettings();
  const clean = normalize({ ...current, ...input, seo: { ...current.seo, ...(input.seo || {}) } });
  const notes = JSON.stringify(clean);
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
