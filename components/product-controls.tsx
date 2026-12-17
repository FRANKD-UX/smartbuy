"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { priceLabel, productPath, rand, type Product } from "@/lib/catalogue";
import { maxQuantity } from "@/lib/shopping";
import { useShop } from "./shop-provider";

export function Favorite({ product }: { product: Product }) {
  const { state, toggleFavorite } = useShop();
  const saved = state.favorites.includes(product.id);
  return <button type="button" className="icon-button favorite" aria-label={`Wishlist: ${product.name}`} aria-pressed={saved} onClick={() => toggleFavorite(product.id)}>
    <Heart aria-hidden="true" fill={saved ? "currentColor" : "none"} />
  </button>;
}

export function CardActions({ product }: { product: Product }) {
  const { add } = useShop();
  return <div className="card-actions">
    {product.options
      ? <Link className="button yellow" href={productPath(product)}>Choose options <ArrowRight /></Link>
      : <button type="button" className="button yellow" onClick={() => add({ productId: product.id, optionId: null, quantity: 1 })} aria-label={`Add to cart: ${product.name}`}><ShoppingCart aria-hidden="true" /> Add to cart</button>}
    <Favorite product={product} />
  </div>;
}

export function Quantity({ label, quantity, change }: { label: string; quantity: number; change: (quantity: number) => void }) {
  return <div className="quantity" role="group" aria-label={`Quantity for ${label}`}>
    <button className="icon-button" type="button" aria-label={`Decrease quantity for ${label}`} disabled={quantity <= 1} onClick={() => change(quantity - 1)}><Minus size={16} /></button>
    <output aria-label="Quantity">{quantity}</output>
    <button className="icon-button" type="button" aria-label={`Increase quantity for ${label}`} disabled={quantity >= maxQuantity} onClick={() => change(quantity + 1)}><Plus size={16} /></button>
  </div>;
}

export function ProductControls({ product }: { product: Product }) {
  const [optionId, setOptionId] = useState(product.options?.find(option => option.advertisedAmount === product.price.amount)?.id ?? null);
  const [quantity, setQuantity] = useState(1);
  const selected = product.options?.find(option => option.id === optionId);
  const { add } = useShop();
  const line = { productId: product.id, optionId, quantity };
  return <>
    <p className="product-price detail-price" aria-live="polite">{selected ? rand(selected.advertisedAmount) : priceLabel(product.price)}</p>
    <p className="muted">{product.price.amount !== null ? "Historical advertised amount. Confirm with SmartBuy." : "Ask SmartBuy to confirm the price."}</p>
    {product.options && <fieldset className="options">
      <legend>Advertised options</legend>
      {product.options.map(option => <label key={option.id} className="option">
        <input type="radio" name="product-option" value={option.id} checked={optionId === option.id} onChange={() => setOptionId(option.id)} />
        <span>{option.label}<strong>{rand(option.advertisedAmount)}</strong></span>
      </label>)}
    </fieldset>}
    <div className="detail-actions">
      <Quantity label={product.name} quantity={quantity} change={setQuantity} />
      <button type="button" className="button yellow" onClick={() => add(line)}><ShoppingCart /> Add to cart</button>
      <Favorite product={product} />
    </div>
    <Link className="button outline" href={`/enquiry/?product=${encodeURIComponent(product.id)}${optionId ? `&option=${encodeURIComponent(optionId)}` : ""}${quantity > 1 ? `&quantity=${quantity}` : ""}`}>Enquire about this product <ArrowRight /></Link>
  </>;
}
