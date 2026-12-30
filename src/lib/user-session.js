import { cookies } from "next/headers";
import { readJsonCookie } from "./session-cookie";

const NAME = "fwy_user";

export async function getUser() {
  const user = readJsonCookie((await cookies()).get(NAME)?.value);
  if (!user?.phone) return null;
  return { phone: String(user.phone), name: String(user.name || "") };
}
