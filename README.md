# FindUrWheeler

India-focused automotive discovery platform — [findurwheeler.com](https://findurwheeler.com).

Built with **Next.js 16 (App Router)**, **React 19**, **JavaScript (JSX)**, and plain CSS with design tokens. No UI or state libraries.

## Requirements

- Node.js **20.9 or newer** (22 LTS recommended)
- npm (bundled with Node)

## Getting started

```bash
npm install
cp .env.example .env.local      # Windows: copy .env.example .env.local
npm run dev                     # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint |
| `npm run inspect:api` | Fetches the cars API and prints its real shape (see below) |

## Connect to GitHub

```bash
git init
git add .
git commit -m "Initial FindUrWheeler scaffold"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo>.git
git push -u origin main
```

## Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_SITE_URL` | Canonical site URL (`https://findurwheeler.com`) — metadata, sitemap, robots |
| `FWY_API_BASE_URL` | WordPress REST base, no trailing slash |
| `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE` | Optional public contact details for the footer, contact page and structured data |
| `NEXT_PUBLIC_FACEBOOK_URL`, `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_YOUTUBE_URL`, `NEXT_PUBLIC_LINKEDIN_URL` | Optional social profiles, also published as `sameAs` links |

`NEXT_PUBLIC_*` values are read at build time, so redeploy after changing them.

## AI discovery

`src/lib/discovery.js` builds the homepage structured data, `/llms.txt` and the Markdown homepage
at `/index.md`. A rewrite in `next.config.mjs` serves that Markdown on `/` when `Accept` starts with `text/markdown`.

`.env.local` is git-ignored; set the same variables in your hosting dashboard.

## Data source

Cars come from the WordPress REST API:

- `GET {FWY_API_BASE_URL}/cars`
- `GET {FWY_API_BASE_URL}/cars/{id}`

`src/lib/api.js` is the only place that talks to it (server-side only, cached 5 minutes).
**Car data shapes are deliberately not assumed yet.** Run `npm run inspect:api`, then document
the real response (JSDoc typedefs) before building the listing and detail pages.

## Structure

```
src/
  app/            routes, layout, global CSS (design tokens live in globals.css)
  components/     Header, MobileMenu, Footer, ComingSoon
  lib/            site.js (name, URL, nav) · api.js (API client)
scripts/          inspect-api.mjs
```

## Current status

- Done: design tokens, Poppins + Inter via `next/font`, accessible header/mobile menu/footer, home page shell, site-wide metadata (`metadataBase`, Open Graph, `en-IN`), `robots.txt`, `sitemap.xml`, 404 and error pages.
- Placeholder (marked `noindex`): `/cars`, `/upcoming-cars`, `/brands`, `/compare`, `/news`.
- Not built yet: listing, car detail, brand, compare and search — pending the API response shape.
- Not included (needs your content): About, Contact, Privacy Policy, Terms pages and social links.
