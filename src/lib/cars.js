import { ApiError, apiGet } from "./api.js";
import { toBrand, toCar } from "./car-model.js";
import { withBrandLogo } from "./brand-logos.js";
import { inBudget, findBudget } from "./facets.js";
import { memo } from "./memory-cache.js";
import { PAGE_SIZE, inMileageBand } from "./listing.js";

const MAX_PAGES = 20;

function rowsOf(payload) {
  if (!payload || payload.success === false || !Array.isArray(payload.data)) {
    throw new Error("Unexpected response from the API");
  }
  return payload.data;
}


const isUsable = (car) => Boolean(car.slug && car.title);

/**
 * Fleet / commercial "Tour" variants (e.g. Alto Tour H1, Wagon R Tour).
 * Shown on brand pages only — hidden from home, /cars listing, compare and facets.
 */
export function isTourCar(car) {
  const name = String(car?.title ?? car?.name ?? "");
  const slug = String(car?.slug ?? "");
  return /\btour\b/i.test(name) || /(^|-)tour(-|$)/i.test(slug);
}

export function withoutTourCars(cars) {
  return (cars || []).filter((car) => !isTourCar(car));
}


const CATALOG_TTL = 10 * 60 * 1000;
const loadCatalog = memo(CATALOG_TTL);
const loadBrands = memo(CATALOG_TTL);
const details = new Map();

async function catalog() {
  return loadCatalog(async () => {
    const first = await apiGet("/cars", { revalidate: 600 });
    const pages = Math.min(Number(first?.pages) || 1, MAX_PAGES);
    const rest = pages > 1
      ? await Promise.all(Array.from({ length: pages - 1 }, (_, i) => apiGet(`/cars?page=${i + 2}`, { revalidate: 600 })))
      : [];
    return [first, ...rest].flatMap(rowsOf).map(toCar).filter(isUsable);
  });
}

/**
 * @param {{ includeTour?: boolean }} [options]
 *   includeTour: true on brand pages so Tour fleet variants are listed there.
 *   Default false — home, /cars facets, compare omit Tour models.
 * The full catalogue is fetched at most once every 10 minutes per process.
 */
export async function getCars(options = {}) {
  const cars = await catalog();
  return options.includeTour ? cars : withoutTourCars(cars);
}

function matchesText(car, query) {
  const haystack = [car.title, car.brand, car.bodyType, car.segment, ...car.fuels].join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

/**
 * One page of the catalogue, filtered in memory.
 * Filtered URLs must not call WordPress again — that is what was exhausting the host.
 */
export async function getCarsPage(filters) {
  let cars = await getCars();
  if (filters.q) cars = cars.filter((car) => matchesText(car, filters.q));
  if (filters.brand) cars = cars.filter((car) => car.brandSlug === filters.brand);
  if (filters.fuel) cars = cars.filter((car) => car.fuels.includes(filters.fuel));
  if (filters.transmission) cars = cars.filter((car) => car.transmissions.includes(filters.transmission));
  if (filters.bodyType) cars = cars.filter((car) => car.bodyType === filters.bodyType);
  if (filters.seats) cars = cars.filter((car) => String(car.seats || "") === filters.seats);
  if (filters.budget) {
    const band = findBudget(filters.budget);
    if (band) cars = cars.filter((car) => inBudget(car, band));
  }
  if (filters.mileage) cars = cars.filter((car) => inMileageBand(car, filters.mileage));

  const priceOf = (car) => car.priceMin ?? car.priceMax ?? Number.POSITIVE_INFINITY;
  const mileageOf = (car) => car.mileageMax ?? car.mileageMin ?? -1;
  cars.sort((a, b) => {
    if (filters.sort === "price_desc") return (b.priceMax ?? b.priceMin ?? 0) - (a.priceMax ?? a.priceMin ?? 0);
    if (filters.sort === "mileage_desc") return mileageOf(b) - mileageOf(a);
    if (filters.sort === "name_asc") return a.title.localeCompare(b.title);
    if (filters.sort === "newest") return String(b.modelYear).localeCompare(String(a.modelYear));
    return priceOf(a) - priceOf(b);
  });

  const pages = Math.max(1, Math.ceil(cars.length / PAGE_SIZE));
  const page = Math.min(filters.page || 1, pages);
  return {
    cars: cars.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: cars.length,
    page,
    pages,
    perPage: PAGE_SIZE,
  };
}

/** GET /cars/{id}. Extra details are optional, so any failure returns null. */
export async function getCarDetail(id) {
  if (!id) return null;
  const key = String(id);
  const hit = details.get(key);
  if (hit && Date.now() - hit.at < CATALOG_TTL) return hit.value;
  try {
    const payload = await apiGet(`/cars/${encodeURIComponent(id)}`, { revalidate: 600 });
    const value = !payload || payload.success === false ? null : payload.data ?? null;
    details.set(key, { at: Date.now(), value });
    if (details.size > 500) details.delete(details.keys().next().value);
    return value;
  } catch {
    return hit ? hit.value : null;
  }
}

/** GET /brands */
export async function getBrands() {
  const brands = await loadBrands(async () => {
    const payload = await apiGet("/brands", { revalidate: 600 });
    return rowsOf(payload).map(toBrand).map(withBrandLogo).filter((brand) => brand.slug && brand.name);
  });
  return brands;
}

/** Brand from the cached list. Returns null when the slug is not active. */
export async function getBrand(slug) {
  try {
    const brands = await getBrands();
    return brands.find((brand) => brand.slug === slug) || null;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/**
 * GET /upcoming-cars. The response shape has not been confirmed yet: it is assumed to be
 * { success, data: [...] } with the same fields as /cars. Never throws.
 */
export async function getUpcomingCars() {
  try {
    const payload = await apiGet("/upcoming-cars", { revalidate: 600 });
    return { ok: true, cars: rowsOf(payload).map(toCar).filter(isUsable) };
  } catch {
    return { ok: false, cars: [] };
  }
}
