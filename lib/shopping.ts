import { optionFor, priceLabel, productById, rand, unitEstimate } from "./catalogue";

export type CartLine = { productId: string; optionId: string | null; quantity: number };
export type Shopping = { version: 1; cart: CartLine[]; favorites: string[] };
export const storageKey = "smartbuy.shopping";
export const emptyShopping: Shopping = { version: 1, cart: [], favorites: [] };
export const maxQuantity = 99;
export const lineKey = ({ productId, optionId }: CartLine) => `${productId}:${optionId ?? ""}`;

function validLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const { productId, optionId, quantity } = value as Partial<CartLine>;
  const product = typeof productId === "string" ? productById.get(productId) : undefined;
  if (!product || typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity) return false;
  return product.options ? typeof optionId === "string" && Boolean(optionFor(product, optionId)) : optionId === null;
}

export function parseShopping(raw: string | null): Shopping {
  try {
    const value = JSON.parse(raw ?? "null");
    if (value?.version !== 1 || !Array.isArray(value.cart) || !Array.isArray(value.favorites)) return emptyShopping;
    const uniqueLines = new Map<string, CartLine>();
    for (const entry of value.cart) {
      if (validLine(entry)) {
        const { productId, optionId, quantity } = entry;
        uniqueLines.set(lineKey(entry), { productId, optionId, quantity });
      }
    }
    return {
      version: 1,
      cart: [...uniqueLines.values()],
      favorites: [...new Set<string>(value.favorites.filter((id: unknown) => typeof id === "string" && productById.has(id)))],
    };
  } catch {
    return emptyShopping;
  }
}

export function changeLine(cart: CartLine[], next: CartLine, previousKey = lineKey(next), replace = false) {
  if (!validLine(next)) return cart;
  const nextKey = lineKey(next);
  const existing = cart.find(line => lineKey(line) === nextKey);
  const quantity = replace && previousKey === nextKey
    ? next.quantity
    : Math.min(maxQuantity, (existing?.quantity ?? 0) + next.quantity);
  const updated = { ...next, quantity };
  const index = cart.findIndex(line => lineKey(line) === (existing ? nextKey : previousKey));
  if (index === -1) return [...cart, updated];
  return cart.flatMap((line, position) => {
    if (index === position) return [updated];
    return lineKey(line) === previousKey ? [] : [line];
  });
}

export function cartSummary(cart: CartLine[]) {
  let subtotal = 0;
  let enquiry = 0;
  let fixed = 0;
  for (const line of cart) {
    const product = productById.get(line.productId)!;
    const unit = unitEstimate(product, line.optionId);
    if (unit === null) enquiry += line.quantity;
    else {
      subtotal += unit * line.quantity;
      fixed += line.quantity;
    }
  }
  return { subtotal, enquiry, fixed };
}

export function whatsAppUrl(number: string, cart: CartLine[], firstName: string, fulfilment: string) {
  const lines = cart.map(line => {
    const product = productById.get(line.productId)!;
    const option = optionFor(product, line.optionId);
    const unit = unitEstimate(product, line.optionId);
    const estimate = unit === null
      ? product.price.amount === null ? "price enquiry" : `${priceLabel(product.price)} historically advertised; please quote`
      : `${rand(unit)} each, historical estimate`;
    return `• ${line.quantity} × ${product.name}${option ? ` (${option.label})` : ""} — ${estimate}`;
  });
  const { subtotal, fixed } = cartSummary(cart);
  const message = [
    firstName.trim() ? `Hi SmartBuy, I’m ${firstName.trim()}. I’d like to enquire about:` : "Hi SmartBuy, I’d like to enquire about:",
    ...lines,
    fixed ? `Historical subtotal for fixed-price items: ${rand(subtotal)}.` : "",
    fulfilment,
    "Please confirm current price, stock, availability and final total.",
  ].filter(Boolean).join("\n");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
