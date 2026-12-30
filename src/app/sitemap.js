import { getBrands, getCars } from "@/lib/cars";
import { getNews } from "@/lib/news";
import { getUsedCars } from "@/lib/used-cars";
import { SITE } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap() {
  const pages = [
    { url: SITE.url, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/cars`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE.url}/brands`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE.url}/upcoming-cars`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE.url}/compare`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE.url}/used-cars`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE.url}/dealers`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE.url}/news`, changeFrequency: "daily", priority: 0.6 },
    { url: `${SITE.url}/about`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE.url}/contact`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE.url}/privacy-policy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE.url}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];

  const [cars, brands, news, used] = await Promise.all([
    getCars().catch(() => []),
    getBrands().catch(() => []),
    getNews().catch(() => ({ articles: [] })),
    getUsedCars().catch(() => ({ cars: [] })),
  ]);

  return [
    ...pages,
    ...brands.filter((brand) => brand.slug).map((brand) => ({ url: `${SITE.url}/brands/${brand.slug}`, changeFrequency: "weekly", priority: 0.7 })),
    ...cars.filter((car) => car.slug).map((car) => ({ url: `${SITE.url}/cars/${car.slug}`, changeFrequency: "weekly", priority: 0.8, images: car.image ? [car.image] : undefined })),
    ...(used.cars || []).filter((car) => car.id).map((car) => ({ url: `${SITE.url}/used-cars/${car.id}`, changeFrequency: "weekly", priority: 0.6 })),
    ...(news.articles || []).filter((article) => article.slug).map((article) => ({ url: `${SITE.url}/news/${article.slug}`, changeFrequency: "monthly", priority: 0.5 })),
  ];
}
