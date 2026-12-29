export const CITIES = [
  "Hyderabad",
  "Bengaluru",
  "Chennai",
  "Mumbai",
  "Delhi",
  "Pune",
  "Kolkata",
  "Ahmedabad",
  "Jaipur",
  "Lucknow",
  "Kochi",
  "Chandigarh",
  "Indore",
  "Coimbatore",
  "Visakhapatnam",
  "Nagpur",
  "Surat",
  "Bhopal",
  "Patna",
  "Bhubaneswar",
];

export const CITY_KEY = "fwy-city";

export function readCity() {
  if (typeof window === "undefined") return "";
  const stored = localStorage.getItem(CITY_KEY);
  if (stored) return stored;
  const match = document.cookie.match(/(?:^|; )fwy_city=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : "";
}

export function writeCity(value) {
  const next = String(value || "");
  if (next) {
    localStorage.setItem(CITY_KEY, next);
    document.cookie = `fwy_city=${encodeURIComponent(next)}; path=/; max-age=31536000; samesite=lax`;
  } else {
    localStorage.removeItem(CITY_KEY);
    document.cookie = "fwy_city=; path=/; max-age=0; samesite=lax";
  }
  window.dispatchEvent(new CustomEvent("fwy-city", { detail: next }));
}

