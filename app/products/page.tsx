import { Suspense } from "react";
import { Listing, SearchListing } from "@/components/listing";
import { Breadcrumbs } from "@/components/site-content";
import { products } from "@/lib/catalogue";

export const metadata = { title: "All products" };

export default function ProductsPage() {
  return <div className="wrap page">
    <Breadcrumbs current="All products" />
    <h1>All products</h1>
    <Suspense fallback={<Listing items={products} />}><SearchListing items={products} /></Suspense>
  </div>;
}
