import { getBrands } from "@/lib/cars";
import { llmsTxt } from "@/lib/discovery";
import { getNews } from "@/lib/news";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  const [brands, news] = await Promise.all([getBrands().catch(() => []), getNews()]);
  return new Response(llmsTxt({ brands, articles: news.articles }), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
