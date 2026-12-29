import Link from "next/link";
import { Breadcrumb } from "@/components/Breadcrumb";
import { SITE } from "@/lib/site";

export const metadata = {
  title: "About Us",
  description: `About ${SITE.name}, an India-focused car discovery platform.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <section className="container page-section prose-page">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />
      <h1 className="section-header__title">About {SITE.name}</h1>
      <p className="section-header__text">
        {SITE.name} helps people in India explore new cars, compare prices and specifications,
        and keep track of upcoming launches, all in one place.
      </p>
      <div className="prose-page__body">
        <p>
          {SITE.name} is an online car discovery platform for buyers in India. It brings the details
          people usually look for before choosing a car together in one place.
        </p>
        <ul>
          <li>
            <Link href="/cars">New cars</Link> you can filter by budget, brand, fuel, transmission,
            body type and seating, with variant prices and specifications on each car page.
          </li>
          <li>
            <Link href="/compare">Side-by-side comparisons</Link> of up to three cars, plus EMI
            estimates for priced cars.
          </li>
          <li>
            <Link href="/used-cars">Used car listings</Link> and a way to list your own car for sale.
          </li>
          <li>
            <Link href="/upcoming-cars">Upcoming launches</Link>, with dates and prices marked as
            expected until they are announced.
          </li>
          <li>
            <Link href="/dealers">Car dealers</Link> and <Link href="/news">car buying guides</Link>.
          </li>
        </ul>
        <p>
          Questions about a car, pricing or a dealership partnership? <Link href="/contact">Contact us</Link>.
        </p>
      </div>
    </section>
  );
}
