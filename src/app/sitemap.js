import { getBrands, getCars } from "@/lib/cars";
import { getNews } from "@/lib/news";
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
    { url: `${SITE.url}/news`, changeFrequency: "daily", priority: 0.6 },
    { url: `${SITE.url}/about`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE.url}/contact`, changeFrequency: "yearly", priority: 0.4 },
  ];

  const [cars, brands, news] = await Promise.all([
    getCars().catch(() => []),
    getBrands().catch(() => []),
    getNews().catch(() => ({ articles: [] })),
  ]);

  return [
    ...pages,
    ...brands.filter((brand) => brand.slug).map((brand) => ({ url: `${SITE.url}/brands/${brand.slug}`, changeFrequency: "weekly", priority: 0.7 })),
    ...cars.filter((car) => car.slug).map((car) => ({ url: `${SITE.url}/cars/${car.slug}`, changeFrequency: "weekly", priority: 0.8 })),
    ...(news.articles || []).filter((article) => article.slug).map((article) => ({ url: `${SITE.url}/news/${article.slug}`, changeFrequency: "monthly", priority: 0.5 })),
  ];
}
