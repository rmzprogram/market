import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PackageX } from "lucide-react";
import { getCategories, listProducts, sortOptions, type SortKey } from "@/lib/catalog";
import { ProductCard } from "@/components/store/product-card";
import { SortSelect } from "@/components/store/sort-select";
import { cn } from "@/lib/format";

export const metadata: Metadata = { title: "المنتجات" };

type Search = { q?: string; category?: string; sort?: string; stock?: string };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const sort = (sortOptions.some((o) => o.value === sp.sort) ? sp.sort : "featured") as SortKey;
  const [cats, rows] = await Promise.all([
    getCategories(),
    listProducts({ q: sp.q, categorySlug: sp.category, sort, inStock: sp.stock === "1" }),
  ]);
  const current = cats.find((c) => c.slug === sp.category);
  const title = sp.q ? `نتائج البحث عن «${sp.q}»` : current?.name ?? (sort === "discount" ? "العروض" : "جميع المنتجات");

  const href = (patch: Partial<Search>) => {
    const next = new URLSearchParams();
    const merged = { ...sp, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) next.set(k, v);
    const s = next.toString();
    return s ? `/products?${s}` : "/products";
  };

  return (
    <div className="container-page py-10">
      <nav className="mb-4 text-sm text-zinc-500" aria-label="مسار التنقل">
        <Link href="/" className="hover:text-ink">الرئيسية</Link> <span className="mx-1">/</span>
        <span className="text-ink">{title}</span>
      </nav>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="mt-1 text-zinc-500">{current?.description ?? `${rows.length} منتج`}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={href({ stock: sp.stock === "1" ? undefined : "1" })}
            className={cn("btn-outline py-2", sp.stock === "1" && "border-primary-500 bg-primary-50 text-primary-800")}
          >
            المتوفر فقط
          </Link>
          <Suspense>
            <SortSelect options={sortOptions} value={sort} />
          </Suspense>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[15rem_1fr]">
        <aside className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
          <h2 className="mb-2 hidden text-sm font-semibold text-zinc-500 lg:block">التصنيفات</h2>
          {[{ id: 0, name: "الكل", slug: "" }, ...cats].map((c) => {
            const active = (sp.category ?? "") === c.slug;
            return (
              <Link
                key={c.id}
                href={href({ category: c.slug || undefined })}
                className={cn(
                  "shrink-0 rounded-xl px-4 py-2.5 text-sm font-medium transition",
                  active ? "bg-primary-700 text-white" : "bg-white text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-50 lg:bg-transparent lg:ring-0",
                )}
              >
                {c.name}
              </Link>
            );
          })}
        </aside>

        {rows.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 py-20 text-center">
            <PackageX className="size-12 text-zinc-300" strokeWidth={1.5} />
            <p className="font-semibold">لا توجد منتجات مطابقة</p>
            <Link href="/products" className="btn-outline mt-2">عرض جميع المنتجات</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
            {rows.map(({ product, categoryName }) => (
              <ProductCard key={product.id} product={product} categoryName={categoryName} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
