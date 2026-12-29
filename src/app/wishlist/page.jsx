import { WishlistList } from "@/components/WishlistList";

export const metadata = {
  title: "Wishlist",
  description: "Cars you saved on FindUrWheeler.",
  robots: { index: false, follow: false },
};

export default function WishlistPage() {
  return (
    <section className="container page-section">
      <h1 className="section-header__title">Wishlist</h1>
      <p className="section-header__text">Cars you save stay on this device.</p>
      <WishlistList />
    </section>
  );
}
