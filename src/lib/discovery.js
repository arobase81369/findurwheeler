import { BUDGETS } from "./facets";
import { hrefWith } from "./listing";
import { CONTACT, SITE, SOCIAL_LINKS } from "./site";

/** Shared descriptions of the site for structured data, /llms.txt and the Markdown homepage. */

const ORIGIN = SITE.url.replace(/\/+$/, "");
const ORGANIZATION_ID = `${ORIGIN}/#organization`;
const WEBSITE_ID = `${ORIGIN}/#website`;

export const absoluteUrl = (path = "/") => (path === "/" ? ORIGIN : `${ORIGIN}${path}`);

export const SECTIONS = [
  { title: "New cars", href: "/cars", text: "New cars on sale in India, with prices, mileage, fuel types and specifications." },
  { title: "Used cars", href: "/used-cars", text: "Used car listings posted by sellers." },
  { title: "Upcoming cars", href: "/upcoming-cars", text: "Expected launches in India. Dates and prices are estimates until announced." },
  { title: "Car brands", href: "/brands", text: "Models, prices and specifications grouped by brand." },
  { title: "Compare cars", href: "/compare", text: "Side-by-side comparison of up to three cars." },
  { title: "Dealers", href: "/dealers", text: "Car dealerships registered on the site." },
  { title: "Car buying guides", href: "/news", text: "Guides on comparing cars, pricing and buying in India." },
];

export const COMPANY_SECTIONS = [
  { title: `About ${SITE.name}`, href: "/about", text: "What the site covers and who it is for." },
  { title: "Contact", href: "/contact", text: "Questions about cars, pricing, test drives or dealer partnerships." },
  { title: "Privacy policy", href: "/privacy-policy", text: "" },
  { title: "Terms and conditions", href: "/terms", text: "" },
];

/** JSON-LD for the homepage. Contact and profile fields appear only when configured. */
export function homeStructuredData({ brands, articles }) {
  const contact = {
    email: CONTACT.email || undefined,
    telephone: CONTACT.phone || undefined,
  };

  const list = (id, name, items, path) =>
    items.length
      ? [
          {
            "@type": "ItemList",
            "@id": `${ORIGIN}/#${id}`,
            name,
            itemListElement: items.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: item.title ?? item.name,
              url: absoluteUrl(`${path}/${item.slug}`),
            })),
          },
        ]
      : [];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: SITE.name,
        url: ORIGIN,
        logo: { "@type": "ImageObject", url: absoluteUrl("/logo.png"), width: 512, height: 512 },
        description: SITE.description,
        slogan: SITE.tagline,
        areaServed: { "@type": "Country", name: "India" },
        ...contact,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          url: absoluteUrl("/contact"),
          areaServed: "IN",
          availableLanguage: ["en"],
          ...contact,
        },
        sameAs: SOCIAL_LINKS.length ? SOCIAL_LINKS.map((link) => link.href) : undefined,
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE.name,
        url: SITE.url,
        description: SITE.description,
        inLanguage: "en-IN",
        publisher: { "@id": ORGANIZATION_ID },
        potentialAction: {
          "@type": "SearchAction",
          target: `${ORIGIN}/cars?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "WebPage",
        "@id": `${ORIGIN}/#webpage`,
        url: ORIGIN,
        name: `${SITE.name} — ${SITE.tagline}`,
        description: SITE.description,
        inLanguage: "en-IN",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORGANIZATION_ID },
      },
      ...list("brands", "Car brands", brands, "/brands"),
      ...list("guides", "Car buying guides", articles, "/news"),
    ],
  };
}

const inline = (value) => String(value ?? "").replace(/\s+/g, " ").replace(/([[\]\\])/g, "\\$1").trim();

function link(title, href, text) {
  const item = `- [${inline(title)}](${absoluteUrl(href)})`;
  return text ? `${item}: ${inline(text)}` : item;
}

function section(title, lines) {
  return lines.length ? [`## ${title}`, "", ...lines, ""] : [];
}

function header() {
  return [
    `# ${SITE.name}`,
    "",
    `> ${SITE.name} is a car discovery website for India. ${SITE.description}`,
    "",
    "Visitors can filter cars by budget, brand, fuel, transmission, body type and seating, compare up to three cars side by side, estimate EMI and on-road prices, and browse used car listings and dealers. Prices are in Indian rupees (INR).",
    "",
  ];
}

function contactLines() {
  return [
    ...(CONTACT.email ? [`- Email: ${CONTACT.email}`] : []),
    ...(CONTACT.phone ? [`- Phone: ${CONTACT.phone}`] : []),
  ];
}

const budgetLinks = () => BUDGETS.map((band) => link(band.label, hrefWith({}, { budget: band.slug })));
const sectionLinks = (items) => items.map((item) => link(item.title, item.href, item.text));
const brandLinks = (brands) =>
  brands.map((brand) => link(brand.name, `/brands/${brand.slug}`, brand.carCount ? `${brand.carCount} ${brand.carCount === 1 ? "model" : "models"}` : ""));
const guideLinks = (articles) => articles.map((article) => link(article.title, `/news/${article.slug}`, article.excerpt));

const carSummary = (car) =>
  [car.launchStatus && car.launchStatus !== "launched" ? car.launchStatusLabel : "", car.priceLabel, car.bodyType, car.fuels.join(", "), car.mileageLabel].filter(Boolean).join(" · ");

export function llmsTxt({ brands, articles }) {
  return [
    ...header(),
    ...[...contactLines(), ...(contactLines().length ? [""] : [])],
    ...section("Browse cars", [...sectionLinks(SECTIONS), link("Homepage in Markdown", "/index.md", "A short overview of the homepage.")]),
    ...section("Cars by budget", budgetLinks()),
    ...section("Brands", brandLinks(brands)),
    ...section("Car buying guides", guideLinks(articles)),
    ...section("Optional", [
      ...sectionLinks(COMPANY_SECTIONS),
      link("Sitemap", "/sitemap.xml", "Every public page, including individual car pages."),
    ]),
  ].join("\n");
}

export function homeMarkdown({ cars, brands, upcoming, articles }) {
  return [
    ...header(),
    ...(cars.length ? [`The catalogue currently lists ${cars.length} cars${brands.length ? ` from ${brands.length} brands` : ""}.`, ""] : []),
    ...section("Browse", sectionLinks(SECTIONS)),
    ...section("Cars by budget", budgetLinks()),
    ...section("Recently added cars", cars.slice(0, 12).map((car) => link(car.title, `/cars/${car.slug}`, carSummary(car)))),
    ...section(
      "Upcoming cars",
      upcoming.slice(0, 6).map((car) => `- ${inline([car.title, car.launchDate, car.priceLabel].filter(Boolean).join(" · "))}`),
    ),
    ...section("Brands", brandLinks(brands.slice(0, 12))),
    ...section("Car buying guides", guideLinks(articles.slice(0, 4))),
    ...section(`About ${SITE.name}`, [...sectionLinks(COMPANY_SECTIONS), ...contactLines()]),
  ].join("\n");
}
