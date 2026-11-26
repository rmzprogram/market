"use client";

import Link from "next/link";
import { useEffect } from "react";
import { X, Minus, Plus, Trash2, ShoppingBag, Truck } from "lucide-react";
import { useCart, cartSubtotal } from "@/lib/cart-store";
import { useHydrated } from "@/lib/use-hydrated";
import { formatPrice, cn } from "@/lib/format";
import { ProductImage } from "@/components/ui/product-image";

export function CartDrawer({ freeShippingThreshold }: { freeShippingThreshold: number }) {
  const { items, open, setOpen, setQty, remove } = useCart();
  const hydrated = useHydrated();
  const subtotal = cartSubtotal(items);
  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const progress = freeShippingThreshold > 0 ? Math.min(100, (subtotal / freeShippingThreshold) * 100) : 100;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  if (!hydrated) return null;

  return (
    <div className={cn("fixed inset-0 z-50", !open && "pointer-events-none")} aria-hidden={!open}>
      <div
        className={cn("absolute inset-0 bg-ink/40 backdrop-blur-[2px] transition-opacity", open ? "opacity-100" : "opacity-0")}
        onClick={() => setOpen(false)}
      />
      <aside
        role="dialog"
        aria-label="سلة المشتريات"
        className={cn(
          "absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <header className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
          <h2 className="text-lg font-bold">سلة المشتريات</h2>
          <button onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-lg hover:bg-zinc-100" aria-label="إغلاق">
            <X className="size-5" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="grid size-20 place-items-center rounded-full bg-primary-50 text-primary-600">
              <ShoppingBag className="size-9" strokeWidth={1.5} />
            </div>
            <p className="font-semibold">سلتك فارغة</p>
            <p className="text-sm text-zinc-500">تصفح منتجاتنا وأضف ما يعجبك</p>
            <Link href="/products" onClick={() => setOpen(false)} className="btn-primary">
              تسوّق الآن
            </Link>
          </div>
        ) : (
          <>
            {freeShippingThreshold > 0 && (
              <div className="border-b border-zinc-100 bg-primary-50/60 px-5 py-3">
                <p className="flex items-center gap-2 text-sm text-primary-800">
                  <Truck className="size-4" />
                  {remaining > 0 ? (
                    <>أضف <b>{formatPrice(remaining)}</b> للحصول على شحن مجاني</>
                  ) : (
                    <b>مبروك! طلبك مؤهل للشحن المجاني 🎉</b>
                  )}
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-primary-100">
                  <div className="h-full rounded-full bg-primary-600 transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
            <ul className="flex-1 divide-y divide-zinc-100 overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-3 py-4">
                  <Link href={`/products/${item.slug}`} onClick={() => setOpen(false)} className="size-20 shrink-0 overflow-hidden rounded-xl bg-zinc-100">
                    <ProductImage src={item.image} alt={item.name} />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-2 text-sm font-medium">{item.name}</p>
                      <button onClick={() => remove(item.productId)} className="text-zinc-400 hover:text-rose-600" aria-label="حذف">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-lg border border-zinc-200">
                        <button className="grid size-8 place-items-center" onClick={() => setQty(item.productId, item.quantity + 1)} aria-label="زيادة">
                          <Plus className="size-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold tabular-nums">{item.quantity}</span>
                        <button className="grid size-8 place-items-center" onClick={() => setQty(item.productId, item.quantity - 1)} aria-label="إنقاص">
                          <Minus className="size-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="space-y-3 border-t border-zinc-100 p-5">
              <div className="flex items-center justify-between">
                <span className="text-zinc-600">المجموع</span>
                <span className="text-xl font-bold">{formatPrice(subtotal)}</span>
              </div>
              <p className="text-xs text-zinc-500">الأسعار شاملة ضريبة القيمة المضافة. الشحن والخصومات تُحسب عند الدفع.</p>
              <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary w-full py-3 text-base">
                إتمام الطلب
              </Link>
              <Link href="/cart" onClick={() => setOpen(false)} className="btn-outline w-full">
                عرض السلة
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
