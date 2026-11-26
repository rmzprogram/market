import Link from "next/link";
import type { Product } from "@/db/schema";
import { ProductImage } from "@/components/ui/product-image";
import { Price } from "@/components/ui/price";
import { Stars } from "@/components/ui/stars";
import { AddToCartButton } from "./add-to-cart";

export function ProductCard({ product, categoryName }: { product: Product; categoryName?: string | null }) {
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;
  const out = product.stock <= 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary-900/5"
    >
      <div className="relative aspect-square overflow-hidden bg-zinc-100">
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          className={`transition duration-500 group-hover:scale-105 ${out ? "opacity-60 grayscale" : ""}`}
        />
        <div className="absolute start-3 top-3 flex flex-col gap-1.5">
          {discount > 0 && <span className="rounded-lg bg-rose-600 px-2 py-1 text-xs font-bold text-white">-{discount}٪</span>}
          {out && <span className="rounded-lg bg-ink/80 px-2 py-1 text-xs font-medium text-white">نفدت الكمية</span>}
          {!out && product.stock <= 5 && (
            <span className="rounded-lg bg-amber-500 px-2 py-1 text-xs font-medium text-white">آخر {product.stock} قطع</span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        {categoryName && <span className="text-xs font-medium text-primary-600">{categoryName}</span>}
        <h3 className="line-clamp-2 min-h-[2.75rem] font-semibold leading-snug text-ink">{product.name}</h3>
        <Stars rating={product.rating} count={product.reviewsCount} />
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <Price price={product.price} compareAt={product.compareAtPrice} size="sm" />
          <AddToCartButton
            compact
            item={{
              productId: product.id,
              slug: product.slug,
              name: product.name,
              price: product.price,
              image: product.images[0] ?? null,
              stock: product.stock,
            }}
          />
        </div>
      </div>
    </Link>
  );
}
