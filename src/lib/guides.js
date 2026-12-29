/** Original FindUrWheeler guides. The WordPress /news feed is not automotive. */

export const GUIDES = [
  {
    slug: "how-to-compare-cars",
    title: "How to compare two cars before you shortlist",
    excerpt: "Use price, mileage, fuel and seating together. A single number rarely picks the right car.",
    category: "Compare",
    date: "28 December 2026",
    dateIso: "2026-12-28T00:00:00.000Z",
    readTime: "4 min read",
    content: [
      "Start with the job the car has to do. A city commute, a family of five and a highway run need different answers. Write those down before you open a comparison.",
      "On FindUrWheeler, open Compare and add two or three cars. Read the rows that actually differ: price range, mileage, fuel, transmission, body type and seats. Ignore rows that match.",
      "Then open each car page. Check the variant prices, not only the starting price. The cheapest variant and the one you would actually buy are often far apart.",
      "Use the test-drive form when two cars are still close. A short drive tells you more about visibility and ride than another specification row.",
    ].join("\n\n"),
  },
  {
    slug: "what-ex-showroom-price-means",
    title: "What an ex-showroom price includes",
    excerpt: "The price on a car card is a range. On-road cost adds tax, registration and insurance.",
    category: "Prices",
    date: "28 December 2026",
    dateIso: "2026-12-27T00:00:00.000Z",
    readTime: "3 min read",
    content: [
      "Ex-showroom price is the price at the dealer before road tax, registration and insurance. Two cities can show different on-road totals for the same variant.",
      "FindUrWheeler shows a price range because a model has many variants. Use the variant list on the car page, then the on-road estimate where it is available.",
      "Ask the dealer for a written breakup. A low ex-showroom figure can still land higher on-road once insurance and accessories are added.",
    ].join("\n\n"),
  },
  {
    slug: "how-to-estimate-car-emi",
    title: "How to estimate a car EMI",
    excerpt: "EMI depends on the amount you finance, the rate and the tenure. The calculator is a guide, not a loan offer.",
    category: "EMI",
    date: "28 December 2026",
    dateIso: "2026-12-26T00:00:00.000Z",
    readTime: "3 min read",
    content: [
      "A useful check is to finance the on-road price minus your down payment, not the starting ex-showroom price. That keeps the EMI closer to what you will pay.",
      "On a car page, use the EMI block under Price and EMI. Change the amount, rate and tenure. A longer tenure lowers the monthly figure and raises the total interest.",
      "The result is an estimate. The lender’s rate, fees and approval can differ. Treat it as a budget check before you book a test drive.",
    ].join("\n\n"),
  },
  {
    slug: "choose-a-car-by-budget",
    title: "Choose a car by budget without missing a model",
    excerpt: "Filter by a price band first, then by body type and fuel. Sort low to high so the list starts with the cars you can consider.",
    category: "Buying",
    date: "28 December 2026",
    dateIso: "2026-12-25T00:00:00.000Z",
    readTime: "4 min read",
    content: [
      "Set the budget from what you can pay on-road, not from a headline starting price. Then open New cars and pick that band.",
      "Add one more filter only: body type if you know the shape you need, or fuel if running cost matters more. Too many filters hide cars that would have fitted.",
      "The listing sorts from low to high by default. Scan mileage and fuel on the card before you open the page. Tour fleet variants stay off this list and appear on the brand page.",
    ].join("\n\n"),
  },
  {
    slug: "before-you-book-a-test-drive",
    title: "What to check before you book a test drive",
    excerpt: "Pick the variant you would buy, name a city, and ask for that car. A different variant on the lot is not the same drive.",
    category: "Test drive",
    date: "28 December 2026",
    dateIso: "2026-12-24T00:00:00.000Z",
    readTime: "3 min read",
    content: [
      "Note the variant name, fuel and transmission from the car page. Put that in the test-drive form, with your city and a preferred date.",
      "On the drive, check three things: how easy it is to see out of the car, how the clutch or automatic behaves in traffic, and whether the rear seat fits the people who will use it.",
      "After the drive, compare that car with one alternative on the Compare page while the feel is still fresh.",
    ].join("\n\n"),
  },
  {
    slug: "how-to-read-mileage",
    title: "How to read mileage on a car page",
    excerpt: "A mileage range is a certified figure, not a promise for your route. Use it to compare cars, then test the one you shortlist.",
    category: "Mileage",
    date: "28 December 2026",
    dateIso: "2026-12-23T00:00:00.000Z",
    readTime: "3 min read",
    content: [
      "The mileage on FindUrWheeler is the range published for that model. City traffic, load and driving style move the real number.",
      "Compare cars in the same fuel. A petrol and a CNG figure are not the same kind of running cost. The filter for mileage bands is on the new-cars page.",
      "If two cars are close on mileage, decide on space, price and the test drive. Chasing the last kilometre on paper is rarely worth a car you dislike.",
    ].join("\n\n"),
  },
];

export function getGuides() {
  return GUIDES.map((guide) => ({
    ...guide,
    id: guide.slug,
    image: `/guides/${guide.slug}.jpg`,
  }));
}

export function getGuide(slug) {
  return getGuides().find((guide) => guide.slug === slug) || null;
}
