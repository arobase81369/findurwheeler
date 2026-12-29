import { getBrands, getCarDetail, getCars } from "@/lib/cars";
import { getNews } from "@/lib/news";
import { SITE } from "@/lib/site";

export const revalidate = 3600;

// lastmod is set only where a real date is known.
const ABOUT_UPDATED = "2026-12-29";
const CONTACT_UPDATED = "2026-12-28";

const day = (value) => {
  const match = /^\d{4}-\d{2}-\d{2}/.exec(String(value ?? ""));
  return match && !Number.isNaN(Date.parse(match[0])) ? match[0] : undefined;
};

const newest = (...dates) => dates.filter(Boolean).sort().pop();

export default async function sitemap() {
  const [cars, brands, news] = await Promise.all([
    getCars().catch(() => []),
    getBrands().catch(() => []),
    getNews().catch(() => ({ articles: [] })),
  ]);
  const articles = (news.articles || []).filter((article) => article.slug);

  // The car list omits dates but is ordered newest update first, so one detail call dates the catalogue.
  const detail = cars[0] && !cars[0].updatedAt ? await getCarDetail(cars[0].id) : null;
  const carsUpdated = newest(...cars.map((car) => day(car.updatedAt)), day(detail?.car?.updated_at));
  const newsUpdated = newest(...articles.map((article) => day(article.dateIso)));

  const pages = [
    { url: SITE.url, lastModified: newest(carsUpdated, newsUpdated), changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/cars`, lastModified: carsUpdated, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE.url}/brands`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE.url}/upcoming-cars`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE.url}/compare`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE.url}/used-cars`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE.url}/dealers`, changeFrequency: "daily", priority: 0.6 },
    { url: `${SITE.url}/news`, lastModified: newsUpdated, changeFrequency: "daily", priority: 0.6 },
    { url: `${SITE.url}/about`, lastModified: ABOUT_UPDATED, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE.url}/contact`, lastModified: CONTACT_UPDATED, changeFrequency: "yearly", priority: 0.4 },
  ];

  return [
    ...pages,
    ...brands.filter((brand) => brand.slug).map((brand) => ({ url: `${SITE.url}/brands/${brand.slug}`, lastModified: day(brand.updatedAt), changeFrequency: "weekly", priority: 0.7 })),
    ...cars.filter((car) => car.slug).map((car, index) => ({
      url: `${SITE.url}/cars/${car.slug}`,
      lastModified: day(car.updatedAt) ?? (index === 0 ? day(detail?.car?.updated_at) : undefined),
      changeFrequency: "weekly",
      priority: 0.8,
    })),
    ...articles.map((article) => ({ url: `${SITE.url}/news/${article.slug}`, lastModified: day(article.dateIso), changeFrequency: "monthly", priority: 0.5 })),
  ];
}
