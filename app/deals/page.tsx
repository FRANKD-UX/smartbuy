import { Listing } from "@/components/listing";
import { Breadcrumbs, ComboFeature } from "@/components/site-content";
import { products } from "@/lib/catalogue";

export const metadata = { title: "Deals & Combos" };
export default function DealsPage() {
  return <div className="wrap page deals-page">
    <Breadcrumbs current="Deals & Combos" />
    <h1>Deals &amp; Combos</h1>
    <p>Browse past SmartBuy promotions. Confirm current prices and bundle contents with the sales team.</p>
    <ComboFeature />
    <section id="combos"><h2>All advertised combos</h2><Listing items={products.filter(product => product.isCombo)} showDepartment={false} /></section>
    <section><h2>Featured deals</h2><Listing items={products.filter(product => product.featured && !product.isCombo)} /></section>
  </div>;
}
