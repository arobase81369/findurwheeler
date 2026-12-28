import { findBudget } from "./facets.js";

export const PAGE_SIZE = 12;

/** Default sort for /cars listing and sort UI. */
export const DEFAULT_SORT = "price_asc";

/** `value` is sent to the API as ?sort=. */
export const SORTS = [
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "newest", label: "Newest" },
  { value: "mileage_desc", label: "Mileage: high to low" },
  { value: "name_asc", label: "Name: A to Z" },
];

const first = (value) => (Array.isArray(value) ? value[0] : value);

/** URL search params -> filter object. Empty sort defaults to price low → high. */
export function readFilters(searchParams) {
  const get = (key) => String(first(searchParams?.[key]) ?? "").trim();
  const sort = get("sort") || DEFAULT_SORT;
  return {
    q: get("q"),
    brand: get("brand"),
    fuel: get("fuel"),
    transmission: get("transmission"),
    bodyType: get("body_type"),
    seats: get("seats"),
    budget: get("budget"),
    mileage: get("mileage"),
    sort,
    page: Math.max(1, parseInt(get("page"), 10) || 1),
  };
}

const PARAM_NAMES = {
  q: "q",
  brand: "brand",
  fuel: "fuel",
  transmission: "transmission",
  bodyType: "body_type",
  seats: "seats",
  budget: "budget",
  mileage: "mileage",
  sort: "sort",
  page: "page",
};

/** Builds a /cars URL from the current filters plus changes. Changing a filter resets the page. */
export function hrefWith(filters, changes = {}) {
  const next = { ...filters, page: 1, ...changes };
  const params = new URLSearchParams();
  for (const [key, param] of Object.entries(PARAM_NAMES)) {
    const value = next[key];
    if (value === "" || value === null || value === undefined) continue;
    // Omit default sort from the URL so links stay clean
    if (key === "sort" && value === DEFAULT_SORT) continue;
    if (key === "page" && Number(value) <= 1) continue;
    params.set(param, String(value));
  }
  const query = params.toString();
  return query ? `/cars?${query}` : "/cars";
}

/** Filter object -> API query params (names as returned in the API's own `filters` echo). */
export function toApiParams(filters) {
  const band = findBudget(filters.budget);
  return {
    search: filters.q,
    brand: filters.brand,
    fuel: filters.fuel,
    transmission: filters.transmission,
    body_type: filters.bodyType,
    seats: filters.seats,
    min_price: band?.min,
    max_price: band?.max,
    sort: filters.sort || DEFAULT_SORT,
    page: filters.page,
    per_page: PAGE_SIZE,
  };
}

export const MILEAGE_BANDS = [
  { value: "under-15", label: "Under 15 kmpl", min: 0, max: 15 },
  { value: "15-20", label: "15–20 kmpl", min: 15, max: 20 },
  { value: "20-plus", label: "20 kmpl and above", min: 20, max: Infinity },
];

export function inMileageBand(car, value) {
  const band = MILEAGE_BANDS.find((item) => item.value === value);
  const mileage = car.mileageMax ?? car.mileageMin;
  if (!band || mileage == null) return false;
  return mileage >= band.min && mileage < band.max;
}
export function activeFilterCount(filters) {
  return ["brand", "fuel", "transmission", "bodyType", "seats", "budget", "mileage"].filter((k) => filters[k]).length;
}
