import { Breadcrumb } from "@/components/Breadcrumb";
import { DealerAccountButton } from "@/components/DealerModal";
import { DealerLocator } from "@/components/DealerLocator";
import { RefreshButton } from "@/components/RefreshButton";
import { StateMessage } from "@/components/StateMessage";
import { getDealers } from "@/lib/dealers";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Find a Dealer — Nearby Showrooms",
  description: "Search authorised dealers by city, state, PIN code or brand and send an enquiry.",
  keywords: ["car dealers", "showrooms near me", "test drive", "dealer locator"],
  alternates: { canonical: "/dealers" },
};

export default async function DealersPage() {
  let dealers = null;
  try {
    dealers = await getDealers();
  } catch {
    dealers = null;
  }

  return (
    <section className="container page-section">
      {dealers?.length ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: "Car dealers",
              itemListElement: dealers.slice(0, 20).map((dealer, index) => ({
                "@type": "ListItem",
                position: index + 1,
                item: {
                  "@type": "AutoDealer",
                  name: dealer.name,
                  address: { "@type": "PostalAddress", addressLocality: dealer.city || undefined, addressRegion: dealer.state || undefined, postalCode: dealer.pincode || undefined, addressCountry: "IN" },
                  telephone: dealer.phone || undefined,
                  url: `${SITE.url}/dealers`,
                },
              })),
            }).replace(/</g, "\\u003c"),
          }}
        />
      ) : null}
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Dealers" }]} />
      <div className="section-header">
        <h1 className="section-header__title">Find a dealer</h1>
        <p className="section-header__text">
          Search showrooms by city, state, PIN code or brand. Coordinates are not on every record yet — map links use the address.
        </p>
        <DealerAccountButton />
      </div>

      {dealers === null ? (
        <StateMessage
          title="Something went wrong while loading dealers."
          text="Please try again in a moment."
          action={<RefreshButton />}
        />
      ) : dealers.length === 0 ? (
        <StateMessage title="No dealers found" text="No active dealers are available right now." />
      ) : (
        <DealerLocator dealers={dealers} />
      )}
    </section>
  );
}
