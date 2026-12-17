import { Cart } from "@/components/cart";
import { Breadcrumbs } from "@/components/site-content";

export const metadata = { title: "Shopping cart" };
export default function CartPage() {
  return <div className="wrap page"><Breadcrumbs current="Cart" /><h1>Your cart</h1><Cart /></div>;
}
