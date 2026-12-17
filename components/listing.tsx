"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { SearchX, SlidersHorizontal, X } from "lucide-react";
import { departments, matchesQuery, priceNotice, type Product } from "@/lib/catalogue";
import { ProductCard } from "./product-card";

const initial = { department: "", min: "", max: "", sort: "featured" };
const byName = (left: Product, right: Product) => left.name.localeCompare(right.name, "en-ZA");
function sortProducts(left: Product, right: Product, sort: string) {
  if (sort === "name") return byName(left, right);
  if (sort === "featured") return Number(right.featured) - Number(left.featured);
  const a = left.price.amount;
  const b = right.price.amount;
  if (a === null || b === null) return Number(a === null) - Number(b === null) || byName(left, right);
  return (sort === "low" ? a - b : b - a) || byName(left, right);
}

export function SearchListing({ items }: { items: Product[] }) {
  const query = useSearchParams().get("q")?.trim() ?? "";
  const router = useRouter();
  return <Listing key={query} items={items} query={query} clearQuery={() => router.replace("/products/", { scroll: false })} />;
}

export function Listing({ items, query = "", clearQuery, showDepartment = true }: {
  items: Product[]; query?: string; clearQuery?: () => void; showDepartment?: boolean;
}) {
  const [filters, setFilters] = useState(initial);
  const departmentControl = useRef<HTMLSelectElement>(null);
  const minPriceControl = useRef<HTMLInputElement>(null);
  const min = filters.min === "" ? null : Number(filters.min);
  const max = filters.max === "" ? null : Number(filters.max);
  const invalidRange = (min !== null && min < 0) || (max !== null && max < 0) || (min !== null && max !== null && min > max);
  const categories = departments.filter(department => items.some(item => item.departmentId === department.id || (department.virtual && item.isCombo)));
  const result = items.filter(product => {
    if (!matchesQuery(product, query)) return false;
    if (filters.department && filters.department !== product.departmentId && !(filters.department === "combos" && product.isCombo)) return false;
    if (invalidRange) return false;
    if (min === null && max === null) return true;
    const amount = product.price.amount;
    return amount !== null && (min === null || amount >= min) && (max === null || amount <= max);
  }).sort((a, b) => sortProducts(a, b, filters.sort));
  const active = Boolean(query || filters.department || filters.min || filters.max || filters.sort !== initial.sort);
  const reset = () => { setFilters(initial); clearQuery?.(); };
  return <>
    {query && <h2 className="search-heading">Results for “{query}”</h2>}
    <section className="filter-panel" aria-label="Filter products">
      <div className="filter-heading"><SlidersHorizontal size={18} /> Filters {active && <button type="button" className="text-button" onClick={reset}>Clear all</button>}</div>
      <div className="filter-fields">
        {showDepartment && <label>Department<select ref={departmentControl} value={filters.department} onChange={event => setFilters({ ...filters, department: event.target.value })}>
          <option value="">All departments</option>
          {categories.map(department => <option key={department.id} value={department.id}>{department.name}</option>)}
        </select></label>}
        <label>Min advertised price (R)<input ref={minPriceControl} type="number" min="0" step="1" value={filters.min} onChange={event => setFilters({ ...filters, min: event.target.value })} /></label>
        <label>Max advertised price (R)<input type="number" min="0" step="1" value={filters.max} onChange={event => setFilters({ ...filters, max: event.target.value })} /></label>
        <label>Sort by<select value={filters.sort} onChange={event => setFilters({ ...filters, sort: event.target.value })}>
          <option value="featured">Featured</option><option value="name">Name (A–Z)</option><option value="low">Price (low to high)</option><option value="high">Price (high to low)</option>
        </select></label>
      </div>
      {invalidRange && <p role="alert">Enter a valid price range. The maximum must be at least the minimum.</p>}
      {active && <div className="chips" aria-label="Active filters">
        {query && <button type="button" onClick={clearQuery}>“{query}” <span className="sr-only">Remove search filter</span><X size={14} aria-hidden="true" /></button>}
        {filters.department && <button type="button" onClick={() => { setFilters({ ...filters, department: "" }); departmentControl.current?.focus(); }}>{departments.find(department => department.id === filters.department)?.name} <span className="sr-only">Remove department filter</span><X size={14} aria-hidden="true" /></button>}
        {(filters.min || filters.max) && <button type="button" onClick={() => { setFilters({ ...filters, min: "", max: "" }); minPriceControl.current?.focus(); }}>Price range <span className="sr-only">Remove price filter</span><X size={14} aria-hidden="true" /></button>}
      </div>}
    </section>
    <div className="listing-meta"><p role="status">{result.length} {result.length === 1 ? "product" : "products"}</p><p>{priceNotice}</p></div>
    {result.length ? <div className="product-grid">{result.map(product => <ProductCard key={product.id} product={product} />)}</div>
      : <div className="empty"><SearchX aria-hidden="true" /><h2>No products match</h2><p>Try another search or adjust your filters.</p>{active && <button className="button yellow" type="button" onClick={reset}>Reset filters</button>}</div>}
  </>;
}
