import { getBrands, getCars, getUpcomingCars } from "@/lib/cars";
import { absoluteUrl, homeMarkdown } from "@/lib/discovery";
import { getNews } from "@/lib/news";

// Generated per request (the upstream data is cached) so the response can forbid shared
// caching: "/" rewrites here, and a cached copy could otherwise reach browsers.
export const dynamic = "force-dynamic";

export async function GET() {
  const [cars, brands, upcoming, news] = await Promise.all([
    getCars().catch(() => []),
    getBrands().catch(() => []),
    getUpcomingCars(),
    getNews(),
  ]);
  return new Response(homeMarkdown({ cars, brands, upcoming: upcoming.cars, articles: news.articles }), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "private, no-store",
      Link: `<${absoluteUrl("/")}>; rel="canonical"`,
    },
  });
}
