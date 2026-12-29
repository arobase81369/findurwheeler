import { apiGet, buildQuery } from "./api";

export function formatInr(value) {
  const amount = Number(value);
  if (!amount) return "Price on request";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function featureList(value) {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  const text = String(value || "").trim();
  if (!text) return [];
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
  } catch {
    /* plain text */
  }
  return text.split(/\r?\n|,/).map((line) => line.trim()).filter(Boolean);
}

export function carImage(car) {
  return car?.primary_image?.image_url || car?.images?.[0]?.image_url || "";
}

export async function getUsedCars(params = {}) {
  const query = buildQuery({ status: "active", per_page: 100, ...params });
  const payload = await apiGet(`/used-cars${query}`, { revalidate: 60 });
  return {
    cars: Array.isArray(payload?.data) ? payload.data : [],
    pagination: payload?.pagination || null,
  };
}

export async function getUsedCar(id) {
  const payload = await apiGet(`/used-cars/${id}`, { revalidate: 60 });
  return payload?.data || null;
}
