import "server-only";
import { cache } from "react";
import { db, products, categories } from "@/db";
import { and, asc, desc, eq, ilike, or, sql, ne, gt } from "drizzle-orm";

export const getCategories = cache(async () =>
  db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.id)),
);

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc" | "bestselling" | "discount";

export const sortOptions: { value: SortKey; label: string }[] = [
  { value: "featured", label: "المميزة" },
  { value: "bestselling", label: "الأكثر مبيعًا" },
  { value: "newest", label: "الأحدث" },
  { value: "price-asc", label: "السعر: من الأقل" },
  { value: "price-desc", label: "السعر: من الأعلى" },
  { value: "discount", label: "العروض" },
];

export async function listProducts(opts: {
  q?: string;
  categorySlug?: string;
  sort?: SortKey;
  inStock?: boolean;
  limit?: number;
}) {
  const conds = [eq(products.active, true)];
  if (opts.q) {
    const term = `%${opts.q.trim()}%`;
    conds.push(or(ilike(products.name, term), ilike(products.description, term), ilike(products.sku, term))!);
  }
  if (opts.categorySlug) {
    conds.push(eq(categories.slug, opts.categorySlug));
  }
  if (opts.inStock) conds.push(gt(products.stock, 0));
  if (opts.sort === "discount") conds.push(sql`${products.compareAtPrice} > ${products.price}`);

  const order = {
    featured: [desc(products.featured), desc(products.soldCount)],
    newest: [desc(products.createdAt), desc(products.id)],
    "price-asc": [asc(products.price)],
    "price-desc": [desc(products.price)],
    bestselling: [desc(products.soldCount)],
    discount: [desc(sql`(${products.compareAtPrice} - ${products.price})::float / ${products.compareAtPrice}`)],
  }[opts.sort ?? "featured"];

  const rows = await db
    .select({ product: products, categoryName: categories.name })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...conds))
    .orderBy(...order)
    .limit(opts.limit ?? 60);
  return rows;
}

export async function getProductBySlug(slug: string) {
  const [row] = await db
    .select({ product: products, category: categories })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.slug, slug), eq(products.active, true)))
    .limit(1);
  return row ?? null;
}

export async function getRelated(productId: number, categoryId: number | null, limit = 4) {
  if (!categoryId) return [];
  return db
    .select()
    .from(products)
    .where(and(eq(products.categoryId, categoryId), ne(products.id, productId), eq(products.active, true)))
    .orderBy(desc(products.soldCount))
    .limit(limit);
}
