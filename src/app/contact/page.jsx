import { Breadcrumb } from "@/components/Breadcrumb";
import { ContactLinks } from "@/components/ContactLinks";
import { LeadForm } from "@/components/LeadForm";
import { SITE } from "@/lib/site";

export const metadata = {
  title: "Contact Us",
  description: `Get in touch with the ${SITE.name} team about cars, pricing, or partnerships.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <section className="container page-section">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <div className="contact-layout">
        <div>
          <h1 className="section-header__title">Contact us</h1>
          <p className="section-header__text">
            Have a question about a car, a brand, or something on {SITE.name}? Send a message and we
            will get back to you.
          </p>
          <ContactLinks className="contact-links--spaced" />
          <ul className="contact-points">
            <li>Pricing and variant questions</li>
            <li>Test drive or callback requests</li>
            <li>Dealer or partnership enquiries</li>
            <li>Website feedback</li>
          </ul>
        </div>
        <LeadForm type="contact" source="contact_page" showCity showState title="Send a message" />
      </div>
    </section>
  );
}
