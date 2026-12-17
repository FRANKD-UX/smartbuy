import { Wishlist } from "@/components/cart";
import { Breadcrumbs } from "@/components/site-content";
import { priceNotice } from "@/lib/catalogue";

export const metadata = { title: "Wishlist" };
export default function WishlistPage() {
  return <div className="wrap page"><Breadcrumbs current="Wishlist" /><h1>Your wishlist</h1><p className="section-note">{priceNotice}</p><Wishlist /></div>;
}
