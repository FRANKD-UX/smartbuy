"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Heart, MessageCircle, ShoppingCart, Trash2 } from "lucide-react";
import { business, optionFor, priceLabel, productById, productPath, products, rand, unitEstimate } from "@/lib/catalogue";
import { cartSummary, lineKey, maxQuantity, whatsAppUrl, type CartLine } from "@/lib/shopping";
import { ProductCard, ProductMedia } from "./product-card";
import { Quantity } from "./product-controls";
import { useShop } from "./shop-provider";

function Empty({ wishlist = false }: { wishlist?: boolean }) {
  const Icon = wishlist ? Heart : ShoppingCart;
  return <div className="empty">
    <Icon aria-hidden="true" />
    <h2>{wishlist ? "Your wishlist is empty" : "Your cart is empty"}</h2>
    <p>{wishlist ? "Save products using the heart button to find them here." : "Add products to request current prices and availability."}</p>
    <Link className="button yellow" href="/products/">Browse products <ArrowRight /></Link>
  </div>;
}

export function Wishlist() {
  const { state, ready } = useShop();
  if (!ready) return <p role="status">Loading your wishlist…</p>;
  const saved = products.filter(product => state.favorites.includes(product.id));
  return saved.length ? <div className="product-grid">{saved.map(product => <ProductCard key={product.id} product={product} />)}</div> : <Empty wishlist />;
}

function CartItems({ cart, edit, remove }: { cart: CartLine[]; edit: (before: CartLine, after: CartLine) => void; remove: (line: CartLine) => void }) {
  return <ul className="cart-items" aria-label="Items in this enquiry">
    {cart.map(line => {
      const product = productById.get(line.productId)!;
      const unit = unitEstimate(product, line.optionId);
      return <li className="cart-line" key={lineKey(line)}>
        <ProductMedia product={product} />
        <div className="cart-line-info">
          <h2><Link href={productPath(product)}>{product.name}</Link></h2>
          {product.options && <label>Option for {product.name}
            <select value={line.optionId ?? ""} onChange={event => edit(line, { ...line, optionId: event.target.value })}>
              {product.options.map(option => <option key={option.id} value={option.id}>{option.label} · {rand(option.advertisedAmount)}</option>)}
            </select>
          </label>}
          <p>{unit === null
            ? <>{priceLabel(product.price)}{product.price.amount !== null && " · Historical advertisement"}<br /><strong>Enquiry required</strong></>
            : <>{rand(unit)} each · Historical estimate<br /><strong>{rand(unit * line.quantity)}</strong></>}</p>
          <div className="cart-line-actions">
            <Quantity label={product.name} quantity={line.quantity} change={quantity => edit(line, { ...line, quantity })} />
            <button className="icon-button" type="button" aria-label={`Remove ${product.name}`} onClick={() => remove(line)}><Trash2 size={19} /></button>
          </div>
        </div>
      </li>;
    })}
  </ul>;
}

function Summary({ cart }: { cart: CartLine[] }) {
  const { subtotal, fixed, enquiry } = cartSummary(cart);
  return <div className="summary">
    <h2>Enquiry summary</h2>
    <dl>
      <div><dt>Historical subtotal</dt><dd>{fixed ? rand(subtotal) : "—"}</dd></div>
      <div><dt>Enquiry-only quantity</dt><dd>{enquiry}</dd></div>
    </dl>
    <p className="muted">The subtotal uses fixed advertised amounts only. Ask SmartBuy for current prices, availability and the final total.</p>
  </div>;
}

export function Cart() {
  const { state, ready, edit, remove } = useShop();
  if (!ready) return <p role="status">Loading your cart…</p>;
  if (!state.cart.length) return <Empty />;
  return <div className="cart-layout">
    <CartItems cart={state.cart} edit={edit} remove={remove} />
    <aside className="panel cart-aside">
      <Summary cart={state.cart} />
      <Link href="/enquiry/" className="button yellow">Prepare order enquiry <ArrowRight /></Link>
      <Link className="text-link" href="/products/">Continue shopping</Link>
    </aside>
  </div>;
}

export function Enquiry() {
  const params = useSearchParams();
  const product = productById.get(params.get("product") ?? "");
  const optionId = params.get("option");
  const advertisedOption = product?.options?.find(option => option.advertisedAmount === product.price.amount);
  const quantityParam = Number(params.get("quantity"));
  const quantity = Number.isInteger(quantityParam) && quantityParam >= 1 && quantityParam <= maxQuantity ? quantityParam : 1;
  const direct = product ? { productId: product.id, optionId: optionFor(product, optionId)?.id ?? advertisedOption?.id ?? null, quantity } : null;
  return <EnquiryForm key={direct ? `${lineKey(direct)}:${direct.quantity}` : "cart"} direct={direct} />;
}

function EnquiryForm({ direct }: { direct: CartLine | null }) {
  const { state, ready, edit, remove } = useShop();
  const [single, setSingle] = useState(direct);
  const [name, setName] = useState("");
  const [fulfilment, setFulfilment] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const contact = business.contacts.find(item => item.whatsapp === contactNumber);
  const cart = direct ? (single ? [single] : []) : state.cart;
  if (!ready) return <p role="status">Loading your enquiry…</p>;
  if (!cart.length) return <Empty />;
  return <div className="cart-layout">
    <CartItems cart={cart} edit={direct ? (_, next) => setSingle(next) : edit} remove={direct ? () => setSingle(null) : remove} />
    <section className="panel enquiry-form" aria-labelledby="send-enquiry">
      <Summary cart={cart} />
      <h2 id="send-enquiry">Contact SmartBuy</h2>
      <label>First name (optional)<input autoComplete="given-name" maxLength={60} value={name} onChange={event => setName(event.target.value)} /></label>
      <label>Delivery or collection (optional)<select value={fulfilment} onChange={event => setFulfilment(event.target.value)}>
        <option value="">Choose if applicable</option>
        <option value="Please let me know the delivery options and fees.">Enquire about delivery</option>
        <option value="Please confirm whether I can collect in Parow.">Enquire about collection</option>
      </select></label>
      <fieldset>
        <legend>Choose a sales contact</legend>
        {business.contacts.map(item => <label className="radio-line" key={item.whatsapp}>
          <input type="radio" name="contact" value={item.whatsapp} checked={contactNumber === item.whatsapp} onChange={() => setContactNumber(item.whatsapp)} />
          {item.name} · {item.display}
        </label>)}
      </fieldset>
      {contact
        ? <a className="button yellow" href={whatsAppUrl(contact.whatsapp, cart, name, fulfilment)} target="_blank" rel="noopener noreferrer"><MessageCircle /> Open WhatsApp enquiry</a>
        : <button className="button yellow" disabled type="button"><MessageCircle /> Open WhatsApp enquiry</button>}
      <p className="muted">Review and send the message yourself in WhatsApp.</p>
    </section>
  </div>;
}
