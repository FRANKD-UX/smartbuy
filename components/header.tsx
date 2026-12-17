"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from "react";
import { ArrowRight, ChevronRight, Clock, CreditCard, Gift, Headphones, Heart, MapPin, Menu, Search, ShoppingCart, Truck, X } from "lucide-react";
import { basePath, business, departmentPath, departments, mapsUrl, matchesQuery, productPath, products } from "@/lib/catalogue";
import { departmentIcons } from "./department-icons";
import { useShop } from "./shop-provider";

export function Wordmark() {
  return <Link href="/" className="wordmark">
    <ShoppingCart aria-hidden="true" />
    <span><strong>Smart<em>Buy</em></strong><small>Electronics &amp; Furniture</small></span>
  </Link>;
}

function CatalogueSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [show, setShow] = useState(false);
  const [active, setActive] = useState(-1);
  const suggestions = query.trim() ? products.filter(product => matchesQuery(product, query)).slice(0, 5) : [];
  const expanded = show && Boolean(query.trim());
  const resultsHref = `/products/?q=${encodeURIComponent(query.trim())}`;
  function submit(event: FormEvent) {
    event.preventDefault();
    setShow(false);
    router.push(active >= 0 && suggestions[active] ? productPath(suggestions[active]) : resultsHref);
  }
  function keyboard(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setShow(false);
      setActive(-1);
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (suggestions.length === 0) return;
      event.preventDefault();
      setShow(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive(previous => previous < 0 && step < 0 ? suggestions.length - 1 : (previous + step + suggestions.length) % suggestions.length);
    }
  }
  return <form className="search" role="search" action={`${basePath}/products/`} onSubmit={submit}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) { setShow(false); setActive(-1); } }}>
    <Search aria-hidden="true" className="search-leading" />
    <input type="search" name="q" aria-label="Search the catalogue" role="combobox" autoComplete="off"
      aria-autocomplete="list" aria-expanded={expanded} aria-controls="search-suggestions"
      aria-activedescendant={expanded && active >= 0 ? `suggestion-${active}` : undefined}
      placeholder="Search for products, brands or deals…" value={query}
      onFocus={() => setShow(true)} onKeyDown={keyboard}
      onChange={event => { setQuery(event.target.value); setShow(true); setActive(-1); }} />
    <button type="submit" aria-label="Search"><Search aria-hidden="true" /></button>
    <div className="suggestions" hidden={!expanded}>
      <ul role="listbox" id="search-suggestions" aria-label="Product suggestions">
        {suggestions.map((product, index) => <li key={product.id} role="option" id={`suggestion-${index}`} aria-selected={index === active}
          onMouseDown={event => event.preventDefault()}
          onClick={() => { setShow(false); setActive(-1); router.push(productPath(product)); }}>
          {product.name}<ChevronRight size={16} aria-hidden="true" />
        </li>)}
      </ul>
      {!suggestions.length && <p role="status">No matching suggestions</p>}
      <Link className="all-results" href={resultsHref} onClick={() => { setShow(false); setActive(-1); }}>See all search results <ArrowRight size={16} /></Link>
    </div>
  </form>;
}

export function Header() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const { state } = useShop();
  const counts = { wishlist: state.favorites.length, cart: state.cart.reduce((sum, line) => sum + line.quantity, 0) };
  function openDepartments(event: MouseEvent<HTMLButtonElement>) {
    trigger.current = event.currentTarget;
    dialog.current?.showModal();
  }
  return <header className="site-header">
    <div className="utility"><div className="wrap utility-inner">
      <a href={mapsUrl}><MapPin /> <span>{business.address.replace(", South Africa", "")}</span></a>
      <Link href="/contact/"><Clock /> <span>Store hours enquiry</span></Link>
      <Link href="/contact/#enquiries"><Truck /> <span>Delivery enquiries</span></Link>
      <Link href="/contact/#enquiries"><CreditCard /> <span>Lay-by enquiries</span></Link>
      <div className="utility-sales"><Headphones /> {business.contacts.map(contact => <a key={contact.name} href={`tel:+${contact.whatsapp}`}>{contact.name}: {contact.display}</a>)}</div>
    </div></div>
    <div className="wrap masthead">
      <button className="mobile-menu icon-button" type="button" aria-label="Open departments" aria-haspopup="dialog" onClick={openDepartments}><Menu /></button>
      <Wordmark />
      <CatalogueSearch key={pathname} />
      <div className="header-actions">
        <Link href="/wishlist/"><small>Wishlist</small><span><Heart aria-hidden="true" /><b>{counts.wishlist}<span className="sr-only"> {counts.wishlist === 1 ? "item" : "items"}</span></b></span></Link>
        <Link href="/cart/"><small>Cart</small><span><ShoppingCart aria-hidden="true" /><b>{counts.cart}<span className="sr-only"> {counts.cart === 1 ? "item" : "items"}</span></b></span></Link>
      </div>
    </div>
    <nav className="department-nav" aria-label="Main navigation">
      <div className="wrap nav-inner">
        <button type="button" aria-haspopup="dialog" onClick={openDepartments}><Menu /> All Categories</button>
        {departments.slice(0, 6).map(department => {
          const Icon = departmentIcons[department.id as keyof typeof departmentIcons];
          return <Link key={department.id} href={departmentPath(department)}><Icon />{department.name}</Link>;
        })}
        <Link href="/deals/" className="nav-deals"><Gift /> Deals &amp; Combos</Link>
      </div>
    </nav>
    <dialog className="department-drawer" ref={dialog} aria-labelledby="drawer-title" onClose={() => trigger.current?.focus()} onClick={event => {
      if (event.target === event.currentTarget) dialog.current?.close();
    }}>
      <div className="drawer-panel">
        <div className="drawer-title"><h2 id="drawer-title">Shop by Department</h2><button type="button" className="icon-button" aria-label="Close departments" onClick={() => dialog.current?.close()}><X /></button></div>
        <nav aria-label="All departments">
          <Link href="/products/" onClick={() => dialog.current?.close()}>All products <ChevronRight /></Link>
          {departments.map(department => {
            const Icon = departmentIcons[department.id as keyof typeof departmentIcons];
            return <Link key={department.id} href={departmentPath(department)} onClick={() => dialog.current?.close()}><Icon />{department.name}<ChevronRight /></Link>;
          })}
          <Link href="/contact/" onClick={() => dialog.current?.close()}>Contact &amp; store enquiries <ChevronRight /></Link>
        </nav>
      </div>
    </dialog>
  </header>;
}
