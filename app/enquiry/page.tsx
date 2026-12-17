import { Suspense } from "react";
import { Enquiry } from "@/components/cart";
import { Breadcrumbs } from "@/components/site-content";

export const metadata = { title: "Order enquiry" };
export default function EnquiryPage() {
  return <div className="wrap page">
    <Breadcrumbs parent={{ title: "Cart", href: "/cart/" }} current="Order enquiry" />
    <h1>Order enquiry</h1>
    <p>Review the items and choose who to contact at SmartBuy.</p>
    <Suspense fallback={<p role="status">Loading your enquiry…</p>}><Enquiry /></Suspense>
  </div>;
}
