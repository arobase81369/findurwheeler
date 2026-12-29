import { cookies } from "next/headers";

const NAME = "fwy_user";

export async function getUser() {
  const raw = (await cookies()).get(NAME)?.value;
  if (!raw) return null;
  try {
    const user = JSON.parse(decodeURIComponent(raw));
    if (!user?.phone) return null;
    return { phone: String(user.phone), name: String(user.name || "") };
  } catch {
    return null;
  }
}
