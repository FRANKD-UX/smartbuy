import { notFound } from "next/navigation";
import { ProductCard, ProductMedia } from "@/components/product-card";
import { ProductControls } from "@/components/product-controls";
import { Breadcrumbs } from "@/components/site-content";
import { departmentById, departmentPath, priceNotice, products } from "@/lib/catalogue";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return products.map(product => ({ slug: product.slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: products.find(product => product.slug === slug)?.name };
}
export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = products.find(item => item.slug === slug);
  if (!product) notFound();
  const department = departmentById.get(product.departmentId)!;
  const related = products.filter(item => item.departmentId === department.id && item.id !== product.id).slice(0, 4);
  const advertisedDate = new Intl.DateTimeFormat("en-ZA", { dateStyle: "long", timeZone: "UTC" }).format(new Date(product.price.offerDate));
  return <div className="wrap page">
    <Breadcrumbs parent={{ title: department.name, href: departmentPath(department) }} current={product.name} />
    <div className="detail">
      <ProductMedia product={product} />
      <div className="panel detail-copy">
        <h1>{product.name}</h1>
        <ProductControls product={product} />
      </div>
    </div>
    <section className="panel detail-source">
      <h2>About this listing</h2>
      {product.notes && <p>{product.notes}</p>}
      <p>Source: SmartBuy TikTok promotion, screenshot captured {advertisedDate}. Ask SmartBuy to confirm current availability and offer terms.</p>
      {product.media.src && <p>Exact product photo pending. The image illustrates the category.</p>}
    </section>
    {related.length > 0 && <section className="related">
      <h2>More in {department.name}</h2><p className="section-note">{priceNotice}</p>
      <div className="product-grid">{related.map(item => <ProductCard key={item.id} product={item} />)}</div>
    </section>}
  </div>;
}
