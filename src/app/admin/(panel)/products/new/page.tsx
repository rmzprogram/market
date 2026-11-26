import { getCategories } from "@/lib/catalog";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProduct() {
  const cats = await getCategories();
  return (
    <>
      <PageHeader title="منتج جديد" />
      <ProductForm categories={cats} />
    </>
  );
}
