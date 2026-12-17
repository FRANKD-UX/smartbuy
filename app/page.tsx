import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Flame } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { ComboFeature, ServiceStrip, VisitBanner } from "@/components/site-content";
import { assetUrl, departmentPath, departments, priceNotice, productById, products } from "@/lib/catalogue";
import { getCampaign } from "@/lib/campaign";

const leadDeals = ["yachisa-smart-tv-32", "hisense-chest-freezer", "l-corner-couch", "cast-iron-pot-set", "goldair-ice-cream-maker"];
const featured = products.filter(product => product.featured).sort((a, b) => {
  const order = (id: string) => leadDeals.includes(id) ? leadDeals.indexOf(id) : leadDeals.length;
  return order(a.id) - order(b.id);
});
const more = ["travelling-trolley-set", "l2-electric-scooter", "plastic-storage", "pvc-floor-stickers", "cleaning-liquid-combo"];

export default function Home() {
  const campaign = getCampaign();
  return <>
    <section className="hero" aria-labelledby="campaign-heading">
      <div className="hero-art">
        <Image src={assetUrl(campaign.image)} alt={campaign.alt} fill sizes="100vw" preload />
        <span>Illustrative image</span>
      </div>
      <div className="wrap hero-content">
        <span className="hero-tag">The SmartBuy catalogue</span>
        <h1 id="campaign-heading">{campaign.title}<br /><em>{campaign.emphasis}</em></h1>
        <p>{campaign.description}</p>
        <Link href={campaign.href} className="button yellow">{campaign.action}<ChevronRight /></Link>
      </div>
    </section>
    <ServiceStrip />
    <div className="wrap home-sections">
      <section className="departments" aria-labelledby="department-heading">
        <h2 id="department-heading">Shop by<br className="desktop-break" /> Department</h2>
        <ul>
          {departments.map(department => <li key={department.id}>
            <Link href={departmentPath(department)} className={department.virtual ? "department-combo" : ""}>
              <div className="department-photo"><Image src={assetUrl(department.illustrativeImage)} alt="" fill sizes="(max-width: 600px) 32vw, 12vw" /></div>
              <span>{department.name}</span>
            </Link>
          </li>)}
        </ul>
      </section>
      <section aria-labelledby="hot-deals">
        <div className="section-top">
          <h2 id="hot-deals"><Flame aria-hidden="true" /> Hot Deals</h2>
          <Link href="/deals/" className="section-link">View all deals <ChevronRight size={17} /></Link>
        </div>
        <p className="section-note">{priceNotice}</p>
        <div className="product-grid home-grid hot-grid">{featured.slice(0, leadDeals.length).map(product => <ProductCard key={product.id} product={product} />)}</div>
      </section>
      <ComboFeature />
      <section aria-labelledby="more-products">
        <div className="section-top"><h2 id="more-products">More to Explore</h2><Link href="/products/" className="section-link">All products <ChevronRight size={17} /></Link></div>
        <p className="section-note">{priceNotice}</p>
        <div className="product-grid home-grid">{more.map(id => <ProductCard key={id} product={productById.get(id)!} />)}</div>
      </section>
      <VisitBanner />
    </div>
  </>;
}
