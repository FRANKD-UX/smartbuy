import Link from "next/link";

export default function NotFound() {
  return <div className="wrap page"><h1>Page not found</h1><p>Browse the catalogue to find a product or department.</p><Link href="/products/" className="button yellow">Browse products</Link></div>;
}
