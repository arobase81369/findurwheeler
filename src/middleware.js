import { NextResponse } from "next/server";

const BOT = /bot|crawl|spider|slurp|archiver|ahrefs|semrush|mj12|dotbot|petal|bytespider|gptbot|claudebot|ccbot|scrapy/i;
const QUERY_PATHS = new Set(["/cars", "/compare", "/used-cars", "/dealers", "/upcoming-cars", "/news"]);

export function middleware(request) {
  const ua = request.headers.get("user-agent") || "";
  if (!BOT.test(ua)) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/account") ||
    pathname.startsWith("/sell") ||
    pathname.startsWith("/dealer") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/wishlist")
  ) {
    return new NextResponse(null, { status: 410, headers: { "X-Robots-Tag": "noindex" } });
  }
  if (search && QUERY_PATHS.has(pathname)) {
    return new NextResponse(null, { status: 410, headers: { "X-Robots-Tag": "noindex" } });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand-logos|banners|icon.svg|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
