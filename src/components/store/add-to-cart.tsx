"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag, Check } from "lucide-react";
import { useCart, type CartItem } from "@/lib/cart-store";
import { cn } from "@/lib/format";

type Item = Omit<CartItem, "quantity">;

export function AddToCartButton({ item, compact }: { item: Item; compact?: boolean }) {
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);
  const out = item.stock <= 0;

  function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    add(item);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  if (compact) {
    return (
      <button
        onClick={onClick}
        disabled={out}
        aria-label={`أضف ${item.name} إلى السلة`}
        className={cn(
          "grid size-10 place-items-center rounded-xl transition",
          out ? "bg-zinc-100 text-zinc-400" : "bg-primary-700 text-white hover:bg-primary-800",
        )}
      >
        {added ? <Check className="size-4.5" /> : <ShoppingBag className="size-4.5" />}
      </button>
    );
  }
  return (
    <button onClick={onClick} disabled={out} className="btn-primary w-full py-3">
      {out ? "نفدت الكمية" : added ? <><Check className="size-4" /> تمت الإضافة</> : <><ShoppingBag className="size-4" /> أضف إلى السلة</>}
    </button>
  );
}

export function ProductPurchase({ item }: { item: Item }) {
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const out = item.stock <= 0;
  return (
    <div className="flex gap-3">
      <div className="flex items-center rounded-xl border border-zinc-200 bg-white">
        <button className="grid size-12 place-items-center text-zinc-600 hover:text-ink" onClick={() => setQty((q) => Math.min(q + 1, item.stock))} aria-label="زيادة الكمية" disabled={out}>
          <Plus className="size-4" />
        </button>
        <span className="w-8 text-center font-semibold tabular-nums">{out ? 0 : qty}</span>
        <button className="grid size-12 place-items-center text-zinc-600 hover:text-ink" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="إنقاص الكمية" disabled={out}>
          <Minus className="size-4" />
        </button>
      </div>
      <button className="btn-primary flex-1 py-3 text-base" disabled={out} onClick={() => add(item, qty)}>
        <ShoppingBag className="size-5" />
        {out ? "نفدت الكمية" : "أضف إلى السلة"}
      </button>
    </div>
  );
}
