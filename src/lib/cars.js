import { ApiError, apiGet, buildQuery } from "./api.js";
import { toBrand, toCar } from "./car-model.js";
import { withBrandLogo } from "./brand-logos.js";
import { inBudget, findBudget } from "./facets.js";
import { PAGE_SIZE, inMileageBand, toApiParams } from "./listing.js";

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


/**
 * Every car (all pages). Used for facets, counts, similar cars and compare.
 * The API is paginated ({ page, per_page, total, pages, data }).
 */
/**
 * @param {{ includeTour?: boolean }} [options]
 *   includeTour: true on brand pages so Tour fleet variants are listed there.
 *   Default false — home, /cars facets, compare omit Tour models.
 */
export async function getCars(options = {}) {
  const includeTour = Boolean(options.includeTour);
  const first = await apiGet("/cars");
  const pages = Math.min(Number(first?.pages) || 1, MAX_PAGES);
  const rest = await Promise.all(
    Array.from({ length: pages - 1 }, (_, i) => apiGet(`/cars?page=${i + 2}`)),
  );
  let cars = [first, ...rest].flatMap(rowsOf).map(toCar).filter(isUsable);
  if (!includeTour) cars = withoutTourCars(cars);
  return cars;
}

function matchesText(car, query) {
  const haystack = [car.title, car.brand, car.bodyType, car.segment, ...car.fuels].join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

/**
 * One filtered, sorted, paginated page of cars, using the API's own filters:
 * brand, fuel, transmission, body_type, seats, min_price, max_price, sort, page, per_page.
 * The text `search` parameter is not confirmed; the API echoes what it applied in `filters`,
 * and if the echo does not match, the text filter is applied here on the returned page instead.
 */
export async function getCarsPage(filters) {
  if (filters.mileage) {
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
    cars = cars.filter((car) => inMileageBand(car, filters.mileage));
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

  const payload = await apiGet(`/cars${buildQuery(toApiParams(filters))}`);
  let cars = rowsOf(payload).map(toCar).filter(isUsable);
  // Main listing never shows Tour fleet variants (those stay on brand pages).
  cars = withoutTourCars(cars);

  let total = Number(payload.total);
  let pages = Number(payload.pages) || 1;

  const searchApplied = !filters.q || payload?.filters?.search === filters.q;
  if (!searchApplied) {
    cars = cars.filter((car) => matchesText(car, filters.q));
    total = cars.length;
    pages = 1;
  }

  return {
    cars,
    total: Number.isFinite(total) ? total : cars.length,
    page: Number(payload.page) || 1,
    pages,
    perPage: Number(payload.per_page) || PAGE_SIZE,
  };
}

/** GET /cars/{id}. Extra details are optional, so any failure returns null. */
export async function getCarDetail(id) {
  if (!id) return null;
  try {
    const payload = await apiGet(`/cars/${encodeURIComponent(id)}`);
    if (!payload || payload.success === false) return null;
    return payload.data ?? null;
  } catch {
    return null;
  }
}

/** GET /brands */
export async function getBrands() {
  const payload = await apiGet("/brands");
  return rowsOf(payload).map(toBrand).map(withBrandLogo).filter((brand) => brand.slug && brand.name);
}

/** GET /brands/{slug}. Returns null when the brand does not exist. */
export async function getBrand(slug) {
  try {
    const payload = await apiGet(`/brands/${encodeURIComponent(slug)}`);
    if (!payload || payload.success === false || !payload.data) return null;
    return withBrandLogo(toBrand(payload.data));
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
    const payload = await apiGet("/upcoming-cars");
    return { ok: true, cars: rowsOf(payload).map(toCar).filter(isUsable) };
  } catch {
    return { ok: false, cars: [] };
  }
}
