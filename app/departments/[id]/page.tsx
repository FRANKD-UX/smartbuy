import { notFound } from "next/navigation";
import { Listing } from "@/components/listing";
import { Breadcrumbs } from "@/components/site-content";
import { departmentById, departments, products } from "@/lib/catalogue";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return departments.map(department => ({ id: department.id }));
}
export async function generateMetadata({ params }: Props) {
  return { title: departmentById.get((await params).id)?.name };
}
export default async function DepartmentPage({ params }: Props) {
  const department = departmentById.get((await params).id);
  if (!department) notFound();
  const items = products.filter(product => department.virtual ? product.isCombo : product.departmentId === department.id);
  return <div className="wrap page">
    <Breadcrumbs parent={{ title: "All products", href: "/products/" }} current={department.name} />
    <h1>{department.name}</h1>
    <Listing items={items} showDepartment={false} />
  </div>;
}
