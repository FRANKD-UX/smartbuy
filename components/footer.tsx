import Link from "next/link";
import { business, disclosure, mapsUrl } from "@/lib/catalogue";
import { ContactLinks } from "./site-content";
import { Wordmark } from "./header";

export function Footer() {
  return <footer className="site-footer"><div className="wrap">
    <div className="footer-grid">
      <div><Wordmark /><p>{disclosure}</p></div>
      <div><h2>Shop SmartBuy</h2><Link href="/products/">All products</Link><Link href="/deals/">Deals &amp; Combos</Link><Link href="/wishlist/">Wishlist</Link></div>
      <div><h2>Visit &amp; contact</h2><a href={mapsUrl}>{business.address}</a><ContactLinks /><a href={business.social.tiktok}>SmartBuy on TikTok</a></div>
      <div><h2>Store enquiries</h2><Link href="/contact/#enquiries">Delivery, lay-by &amp; hours</Link><Link href="/contact/">About this storefront</Link></div>
    </div>
    <div className="footer-bottom">100 Websites Challenge · SmartBuy storefront concept</div>
  </div></footer>;
}
