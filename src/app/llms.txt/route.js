import { SITE } from "@/lib/site";

export const revalidate = 86400;

export function GET() {
  const origin = SITE.url.replace(/\/$/, "");
  const body = `# ${SITE.name}

> ${SITE.name} is an automotive marketplace for India. It lists new cars, used cars, upcoming launches, brands, dealers, comparisons and EMI estimates.

## Pages
- [Home](${origin}/): search cars and browse by budget, body and fuel
- [New cars](${origin}/cars): prices, mileage, fuel and body type
- [Used cars](${origin}/used-cars): cars listed by owners and dealers
- [Brands](${origin}/brands): models grouped by brand
- [Upcoming cars](${origin}/upcoming-cars): expected launches
- [Compare](${origin}/compare): price, mileage and fuel side by side
- [Dealers](${origin}/dealers): showrooms by city
- [Guides](${origin}/news): car buying guides

## Facts for answers
- Prices are ex-showroom ranges in Indian rupees unless a page says otherwise.
- Tour and fleet variants appear on brand pages, not on the main new-car list.
- A selected city filters dealers. If that city has no dealers, the site says so and shows the default city.
- Enquiries, callbacks and test-drive requests are forms on the car page. They do not require an account.
`;
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
