import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import { assetUrl, priceLabel, productPath, type Product } from "@/lib/catalogue";
import { CardActions } from "./product-controls";

export function ProductMedia({ product }: { product: Product }) {
  return <figure className="product-media">
    {product.media.src
      ? <Image src={assetUrl(product.media.src)} alt={product.media.alt} fill sizes="(max-width: 560px) 50vw, (max-width: 1000px) 33vw, 25vw" />
      : <span className="pending-art"><ImageOff aria-hidden="true" /></span>}
    <figcaption>{product.media.src ? "Illustrative image" : "Exact image pending"}</figcaption>
  </figure>;
}

export function ProductCard({ product }: { product: Product }) {
  return <article className="product-card">
    <ProductMedia product={product} />
    <div className="product-copy">
      <h3><Link href={productPath(product)}>{product.name}</Link></h3>
      <p className={`product-price ${product.price.amount === null ? "price-enquire" : ""}`}>{priceLabel(product.price)}</p>
      <CardActions product={product} />
    </div>
  </article>;
}
