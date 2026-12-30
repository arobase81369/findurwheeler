import { Breadcrumb } from "@/components/Breadcrumb";
import { NewsCard } from "@/components/NewsCards";
import { PageBanner } from "@/components/PageBanner";
import { RefreshButton } from "@/components/RefreshButton";
import { StateMessage } from "@/components/StateMessage";
import { getNews } from "@/lib/news";

export const revalidate = 300;

export const metadata = {
  title: "Car Buying Guides — Price, EMI, Mileage and Test Drives",
  description: "Practical guides for choosing a car in India: compare models, read prices, estimate EMI and prepare for a test drive.",
  keywords: ["car buying guide", "car EMI", "car mileage", "test drive tips"],
  alternates: { canonical: "/news" },
};

export default async function NewsPage() {
  const { ok, articles } = await getNews();

  return (
    <>
      <PageBanner eyebrow="Guides" title="Car buying guides" text="Written for FindUrWheeler. These replace unrelated posts from the content feed." />
      <section className="container page-section">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "News" }]} />
      <div className="section-header">
        <h2 className="section-header__title">All guides</h2>
        <p className="section-header__text">How to compare, read a price, estimate EMI and book a test drive.</p>
      </div>

      {!ok ? (
        <StateMessage title="News is unavailable right now." text="Please try again in a moment." action={<RefreshButton />} />
      ) : articles.length === 0 ? (
        <StateMessage title="No news yet" text="No articles have been published yet. Please check back soon." />
      ) : (
        <ul className="news-grid">
          {articles.map((article) => (
            <li key={article.slug}>
              <NewsCard article={article} variant="card" as="h2" />
            </li>
          ))}
        </ul>
      )}
    </section>
    </>
  );
}
