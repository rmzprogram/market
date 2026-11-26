"use client";

import { ShoppingBag } from "lucide-react";
import { useCart, cartCount } from "@/lib/cart-store";
import { useHydrated } from "@/lib/use-hydrated";

export function CartButton() {
  const items = useCart((s) => s.items);
  const setOpen = useCart((s) => s.setOpen);
  const hydrated = useHydrated();
  const count = hydrated ? cartCount(items) : 0;
  return (
    <button
      onClick={() => setOpen(true)}
      className="relative grid size-11 place-items-center rounded-xl text-ink transition hover:bg-zinc-100"
      aria-label={`السلة (${count})`}
    >
      <ShoppingBag className="size-5.5" />
      {count > 0 && (
        <span className="absolute -top-0.5 -end-0.5 grid min-w-5 place-items-center rounded-full bg-accent-400 px-1 text-[11px] font-bold text-primary-950">
          {count}
        </span>
      )}
    </button>
  );
}
