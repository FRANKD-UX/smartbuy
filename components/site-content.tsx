import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronRight, Clock, CreditCard, Headphones, MapPin, Store, Truck } from "lucide-react";
import { assetUrl, business, mapsUrl, productById, productPath } from "@/lib/catalogue";
import { comboCampaigns } from "@/lib/campaign";

export function Breadcrumbs({ parent, current }: { parent?: { title: string; href: string }; current: string }) {
  return <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><ChevronRight />
    {parent && <><Link href={parent.href}>{parent.title}</Link><ChevronRight /></>}
    <span aria-current="page">{current}</span>
  </nav>;
}

export function ServiceStrip() {
  const items = [
    { Icon: Truck, title: "Delivery enquiries", text: "Ask about options and fees", href: "/contact/#enquiries" },
    { Icon: CreditCard, title: "Lay-by enquiries", text: "Ask about terms", href: "/contact/#enquiries" },
    { Icon: Clock, title: "Store hours", text: "Check before you visit", href: "/contact/#enquiries" },
    { Icon: Store, title: "Visit our store", text: "40 West Street, Parow", href: mapsUrl },
    { Icon: Headphones, title: "Sales & enquiries", text: "Speak to Ali or Mia", href: "/contact/#sales" },
  ];
  return <section className="services" aria-label="Store services"><div className="wrap services-inner">
    {items.map(({ Icon, title, text, href }) => <Link key={title} href={href}><Icon aria-hidden="true" /><span><strong>{title}</strong><small>{text}</small></span></Link>)}
  </div></section>;
}

export function ComboFeature() {
  return <section className="combo-feature" aria-labelledby="combo-heading">
    <div className="combo-intro">
      <h2 id="combo-heading">Smart Combos</h2>
      <p>Explore advertised bundles for your kitchen and living room.</p>
      <Link href="/deals/#combos" className="button red">Explore combos <ArrowRight /></Link>
    </div>
    {comboCampaigns.map(combo => <Link key={combo.id} className="combo-image" href={productPath(productById.get(combo.id)!)}>
      <Image src={assetUrl(combo.image)} alt={combo.alt} fill sizes="(max-width: 650px) 50vw, 25vw" />
      <span><small>Illustrative image</small><strong>{combo.title} <ChevronRight size={18} /></strong></span>
    </Link>)}
  </section>;
}

export function ContactLinks({ whatsapp = false }: { whatsapp?: boolean }) {
  return <ul className="contact-links">
    {business.contacts.map(contact => <li key={contact.name}>
      <a href={`tel:+${contact.whatsapp}`}>{contact.name} · {contact.display}</a>
      {whatsapp && <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp {contact.name}</a>}
    </li>)}
  </ul>;
}

export function VisitBanner() {
  return <section className="visit-banner">
    <MapPin aria-hidden="true" />
    <div><h2>Visit SmartBuy in Parow</h2><p>{business.address}</p></div>
    <Link href="/contact/" className="button outline">Store &amp; sales enquiries <ArrowRight /></Link>
  </section>;
}
