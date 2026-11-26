import { count, eq, asc } from "drizzle-orm";
import { Trash2 } from "lucide-react";
import { db, categories, products } from "@/db";
import { PageHeader, Table, Th, Td } from "@/components/admin/ui";
import { CategoryForm } from "@/components/admin/simple-forms";
import { ConfirmButton } from "@/components/admin/form-state";
import { ProductImage } from "@/components/ui/product-image";
import { deleteCategoryAction } from "../actions";

export default async function Categories() {
  const rows = await db
    .select({ c: categories, n: count(products.id) })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder));
  return (
    <>
      <PageHeader title="التصنيفات" />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Table>
          <thead><tr><Th>التصنيف</Th><Th>الرابط</Th><Th>المنتجات</Th><Th>الترتيب</Th><Th /></tr></thead>
          <tbody>
            {rows.map(({ c, n }) => (
              <tr key={c.id}>
                <Td>
                  <div className="flex items-center gap-3">
                    <div className="size-10 overflow-hidden rounded-lg bg-zinc-100"><ProductImage src={c.image} alt={c.name} /></div>
                    <div><p className="font-medium">{c.name}</p><p className="text-xs text-zinc-400">{c.description}</p></div>
                  </div>
                </Td>
                <Td className="font-mono text-xs text-zinc-500" >{c.slug}</Td>
                <Td>{n}</Td>
                <Td>{c.sortOrder}</Td>
                <Td>
                  <form action={deleteCategoryAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <ConfirmButton message="حذف التصنيف؟ ستبقى منتجاته بدون تصنيف." className="text-zinc-400 hover:text-rose-600"><Trash2 className="size-4" /></ConfirmButton>
                  </form>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
        <CategoryForm />
      </div>
    </>
  );
}
