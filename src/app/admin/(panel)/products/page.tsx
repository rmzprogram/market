import Link from "next/link";
import { desc, eq, ilike, or } from "drizzle-orm";
import { Plus, Search, Pencil } from "lucide-react";
import { db, products, categories } from "@/db";
import { formatPrice, formatNumber } from "@/lib/format";
import { PageHeader, Table, Th, Td, Empty } from "@/components/admin/ui";
import { ProductImage } from "@/components/ui/product-image";
import { toggleProductAction } from "../actions";

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ q?: string; saved?: string }> }) {
  const { q, saved } = await searchParams;
  const rows = await db
    .select({ p: products, category: categories.name })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(q ? or(ilike(products.name, `%${q}%`), ilike(products.sku, `%${q}%`)) : undefined)
    .orderBy(desc(products.createdAt), desc(products.id));

  const stockValue = rows.reduce((s, r) => s + (r.p.costPrice ?? 0) * r.p.stock, 0);

  return (
    <>
      <PageHeader
        title="المنتجات"
        subtitle={`${rows.length} منتج · قيمة المخزون بالتكلفة ${formatPrice(stockValue)}`}
        action={<Link href="/admin/products/new" className="btn-primary"><Plus className="size-4" /> منتج جديد</Link>}
      />
      {saved && <p className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">تم حفظ المنتج بنجاح ✓</p>}
      <form className="relative mb-4 max-w-sm">
        <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
        <input name="q" defaultValue={q} placeholder="بحث بالاسم أو SKU" className="input ps-9" />
      </form>
      {rows.length === 0 ? (
        <Empty text="لا توجد منتجات" />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>المنتج</Th><Th>التصنيف</Th><Th>السعر</Th><Th>الهامش</Th><Th>المخزون</Th><Th>المبيعات</Th><Th>الحالة</Th><Th />
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, category }) => {
              const margin = p.costPrice ? Math.round(((p.price / 1.15 - p.costPrice) / (p.price / 1.15)) * 100) : null;
              return (
                <tr key={p.id} className="hover:bg-zinc-50/60">
                  <Td>
                    <div className="flex items-center gap-3">
                      <div className="size-11 shrink-0 overflow-hidden rounded-lg bg-zinc-100"><ProductImage src={p.images[0]} alt={p.name} /></div>
                      <div className="min-w-0">
                        <Link href={`/admin/products/${p.id}`} className="block truncate font-medium hover:text-primary-700">{p.name}</Link>
                        <span className="text-xs text-zinc-400" dir="ltr">{p.sku}</span>
                      </div>
                    </div>
                  </Td>
                  <Td className="text-zinc-600">{category ?? "—"}</Td>
                  <Td className="font-semibold whitespace-nowrap">{formatPrice(p.price)}</Td>
                  <Td>{margin != null ? <span className={margin >= 40 ? "text-emerald-600" : "text-amber-600"}>{margin}٪</span> : "—"}</Td>
                  <Td>
                    <span className={`badge ${p.stock === 0 ? "bg-rose-50 text-rose-700 ring-rose-600/20" : p.stock <= 5 ? "bg-amber-50 text-amber-700 ring-amber-600/20" : "bg-zinc-50 text-zinc-700 ring-zinc-500/20"}`}>
                      {p.stock}
                    </span>
                  </Td>
                  <Td className="text-zinc-600">{formatNumber(p.soldCount)}</Td>
                  <Td>
                    <form action={toggleProductAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="active" value={String(p.active)} />
                      <button className={`relative h-6 w-11 rounded-full transition ${p.active ? "bg-primary-600" : "bg-zinc-300"}`} aria-label={p.active ? "إخفاء" : "إظهار"}>
                        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${p.active ? "start-5.5" : "start-0.5"}`} />
                      </button>
                    </form>
                  </Td>
                  <Td>
                    <Link href={`/admin/products/${p.id}`} className="grid size-8 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100" aria-label="تعديل"><Pencil className="size-4" /></Link>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </>
  );
}
