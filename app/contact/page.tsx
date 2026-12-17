import { MapPin, Phone } from "lucide-react";
import { Breadcrumbs, ContactLinks, TikTokLink } from "@/components/site-content";
import { business, disclosure, mapsUrl } from "@/lib/catalogue";

export const metadata = { title: "Contact & About" };
export default function ContactPage() {
  return <div className="wrap page contact-page">
    <Breadcrumbs current="Contact & About" />
    <h1>Contact &amp; About</h1>
    <div className="contact-grid">
      <section className="panel"><MapPin /><h2>Visit SmartBuy</h2><address>{business.address}</address><a className="button yellow" href={mapsUrl}>Get directions</a></section>
      <section className="panel" id="sales" aria-labelledby="sales-heading">
        <Phone aria-hidden="true" />
        <h2 id="sales-heading">Sales contacts</h2>
        <ContactLinks whatsapp />
        <TikTokLink />
      </section>
      <iframe
        title={`SmartBuy store location — ${business.address}`}
        src={`https://www.google.com/maps?q=${encodeURIComponent(business.address)}&z=16&output=embed`}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        style={{ gridColumn: "1 / -1", width: "100%", height: "clamp(260px, 34vw, 420px)", border: 0, borderRadius: 12 }}
      />
      <section className="panel" id="enquiries"><h2>Store enquiries</h2><ul><li>{business.delivery}.</li><li>{business.layBy}.</li><li>Ask the sales team to confirm store hours before visiting.</li></ul></section>
      <section className="panel"><h2>About this storefront</h2><p>{disclosure}</p><p>This frontend demonstration was built for the 100 Websites Challenge using historical SmartBuy promotions.</p></section>
    </div>
  </div>;
}
