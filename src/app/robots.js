import { SITE } from "@/lib/site";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Exact matches for the dealer dashboard, so the public /dealers page stays crawlable.
      disallow: ["/admin", "/api", "/sell", "/dealer$", "/dealer/"],
      // Search indexing and use in AI answers are welcome. ai-train is left unstated,
      // which neither grants nor restricts training use.
      other: { "Content-Signal": "search=yes, ai-input=yes" },
    },
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
