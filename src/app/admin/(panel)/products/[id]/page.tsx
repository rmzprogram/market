import { notFound } from "next/navigation";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { ExternalLink, Trash2 } from "lucide-react";
import { db, products } from "@/db";
import { getCategories } from "@/lib/catalog";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";
import { ConfirmButton } from "@/components/admin/form-state";
import { deleteProductAction } from "../../actions";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await db.query.products.findFirst({ where: eq(products.id, Number(id) || 0) });
  if (!product) notFound();
  const cats = await getCategories();
  return (
    <>
      <PageHeader
        title={product.name}
        subtitle="تعديل المنتج"
        action={
          <div className="flex gap-2">
            <Link href={`/products/${product.slug}`} target="_blank" className="btn-outline"><ExternalLink className="size-4" /> عرض</Link>
            <form action={deleteProductAction}>
              <input type="hidden" name="id" value={product.id} />
              <ConfirmButton message="هل أنت متأكد من حذف المنتج نهائيًا؟" className="btn-outline text-rose-600 hover:bg-rose-50">
                <Trash2 className="size-4" /> حذف
              </ConfirmButton>
            </form>
          </div>
        }
      />
      <ProductForm product={product} categories={cats} />
    </>
  );
}
