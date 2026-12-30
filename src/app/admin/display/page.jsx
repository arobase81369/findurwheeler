import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { DisplaySettingsForm } from "@/components/DisplaySettingsForm";
import { isAdmin } from "@/lib/admin";
import { getCars } from "@/lib/cars";
import { getDisplaySettings } from "@/lib/display-settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Display settings", robots: { index: false, follow: false } };

export default async function DisplaySettingsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [settings, cars] = await Promise.all([
    getDisplaySettings(),
    getCars().catch(() => []),
  ]);

  return (
    <AdminShell title="Display settings">
      <p className="section-header__text">
        Choose the hero cars, recommended cars, advertiser banners and the homepage title, description and keywords.
      </p>
      <DisplaySettingsForm
        settings={settings}
        cars={cars.map((car) => ({ slug: car.slug, title: car.title }))}
      />
    </AdminShell>
  );
}
