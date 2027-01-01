import { SITE } from "@/lib/site";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/api",
        "/sell",
        "/dealer",
        "/account",
        "/login",
        "/wishlist",
        "/cars?",
        "/compare?",
        "/used-cars?",
        "/dealers?",
        "/upcoming-cars?",
        "/news?",
      ],
    },
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
