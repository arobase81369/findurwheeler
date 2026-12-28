import { cookies } from "next/headers";

const COOKIE = "fwy_admin";

export function adminPassword() {
  return process.env.ADMIN_PASSWORD || "";
}

export function apiKey() {
  return process.env.FWY_API_KEY || process.env.X_FWY_API_KEY || "";
}

export async function isAdmin() {
  const expected = adminPassword();
  if (!expected) return false;
  const jar = await cookies();
  return jar.get(COOKIE)?.value === expected;
}

export function adminCookieName() {
  return COOKIE;
}
