import { redirect } from "next/navigation";
import { AuthGate } from "@/components/AuthGate";
import { getUser } from "@/lib/user-session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Login", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getUser()) redirect("/account");
  return (
    <section className="container page-section">
      <AuthGate initial="user" />
    </section>
  );
}
