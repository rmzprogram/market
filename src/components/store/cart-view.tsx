"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart, cartSubtotal } from "@/lib/cart-store";
import { useHydrated } from "@/lib/use-hydrated";
import { formatPrice } from "@/lib/format";
import { ProductImage } from "@/components/ui/product-image";

export function CartView({ freeShippingThreshold }: { freeShippingThreshold: number }) {
  const { items, setQty, remove } = useCart();
  const hydrated = useHydrated();
  if (!hydrated) return <div className="card h-64 animate-pulse" />;

  if (items.length === 0)
    return (
      <div className="card flex flex-col items-center gap-4 py-20 text-center">
        <ShoppingBag className="size-14 text-zinc-300" strokeWidth={1.3} />
        <p className="text-lg font-semibold">سلتك فارغة</p>
        <Link href="/products" className="btn-primary">تصفح المنتجات</Link>
      </div>
    );

  const subtotal = cartSubtotal(items);
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <ul className="card divide-y divide-zinc-100">
        {items.map((item) => (
          <li key={item.productId} className="flex gap-4 p-4 sm:p-5">
            <Link href={`/products/${item.slug}`} className="size-24 shrink-0 overflow-hidden rounded-xl bg-zinc-100">
              <ProductImage src={item.image} alt={item.name} />
            </Link>
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex-1">
                <Link href={`/products/${item.slug}`} className="font-semibold hover:text-primary-700">{item.name}</Link>
                <p className="mt-1 text-sm text-zinc-500">{formatPrice(item.price)}</p>
              </div>
              <div className="flex items-center justify-between gap-6">
                <div className="flex items-center rounded-xl border border-zinc-200">
                  <button className="grid size-9 place-items-center" onClick={() => setQty(item.productId, item.quantity + 1)} aria-label="زيادة"><Plus className="size-4" /></button>
                  <span className="w-8 text-center font-semibold tabular-nums">{item.quantity}</span>
                  <button className="grid size-9 place-items-center" onClick={() => setQty(item.productId, item.quantity - 1)} aria-label="إنقاص"><Minus className="size-4" /></button>
                </div>
                <span className="w-24 text-end font-bold">{formatPrice(item.price * item.quantity)}</span>
                <button onClick={() => remove(item.productId)} className="text-zinc-400 hover:text-rose-600" aria-label="حذف"><Trash2 className="size-5" /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <aside className="card h-fit space-y-4 p-6 lg:sticky lg:top-36">
        <h2 className="text-lg font-bold">ملخص السلة</h2>
        <div className="flex justify-between text-zinc-600"><span>المجموع الفرعي</span><span className="font-semibold text-ink">{formatPrice(subtotal)}</span></div>
        <div className="flex justify-between text-sm text-zinc-500">
          <span>الشحن</span>
          <span>{freeShippingThreshold > 0 && subtotal >= freeShippingThreshold ? "مجاني" : "يُحسب عند الدفع"}</span>
        </div>
        <Link href="/checkout" className="btn-primary w-full py-3 text-base">متابعة الدفع</Link>
        <Link href="/products" className="btn-ghost w-full">مواصلة التسوق</Link>
      </aside>
    </div>
  );
}
