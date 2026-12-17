import rawCatalogue from "../data/catalogue.json" with { type: "json" };
import rawBusiness from "../data/business.json" with { type: "json" };

export const priceTypes = ["advertised", "from", "bulk", "bulk-from", "enquire"] as const;
export type Price = {
  amount: number | null;
  currency: string;
  type: (typeof priceTypes)[number];
  status: string;
  offerDate: string;
  availability: string;
};
export type Department = { id: string; name: string; illustrativeImage: string; virtual?: boolean };
export type Option = { id: string; label: string; advertisedAmount: number };
export type Product = {
  id: string;
  slug: string;
  name: string;
  departmentId: string;
  price: Price;
  isCombo: boolean;
  featured: boolean;
  media: { src: string | null; type: "pending" | "ai-illustration"; alt: string };
  source: { type: string; batch: number; file?: string; additionalFile?: string };
  options?: Option[];
  notes?: string;
};

export const catalogue = rawCatalogue as Omit<typeof rawCatalogue, "products" | "departments"> & {
  departments: Department[];
  products: Product[];
};
export const business = rawBusiness;
export const { products, departments } = catalogue;
export const productById = new Map(products.map(product => [product.id, product]));
export const departmentById = new Map(departments.map(department => [department.id, department]));
export const productPath = (product: Product) => `/products/${product.slug}/`;
export const departmentPath = (department: Department) => `/departments/${department.id}/`;
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const assetUrl = (path: string) => `${basePath}/${path}`;
export const disclosure = "Independent storefront concept. Confirm price, availability and offer terms with SmartBuy.";
export const priceNotice = "Historical advertised prices · Confirm with SmartBuy";
export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.address)}`;
export const rand = new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR", maximumFractionDigits: 0 }).format;
export const optionFor = (product: Product, optionId: string | null) => product.options?.find(option => option.id === optionId);

export function unitEstimate(product: Product, optionId: string | null) {
  if (product.options) return optionFor(product, optionId)?.advertisedAmount ?? null;
  return product.price.type === "advertised" ? product.price.amount : null;
}

export function priceLabel({ amount, type }: Price) {
  if (amount === null) return "Enquire for price";
  const prefix = { advertised: "", from: "From ", bulk: "Bulk ", "bulk-from": "Bulk from ", enquire: "" };
  return prefix[type] + rand(amount);
}

export function matchesQuery(product: Product, query: string) {
  const haystack = [product.name, departmentById.get(product.departmentId)?.name, product.isCombo ? "combo deals" : "", ...product.options?.map(option => option.label) ?? []].join(" ").toLowerCase();
  return query.toLowerCase().trim().split(/\s+/).every(word => haystack.includes(word));
}
