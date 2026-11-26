"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart-store";

export function ClearCart() {
  const clear = useCart((s) => s.clear);
  useEffect(() => clear(), [clear]);
  return null;
}

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn-outline print:hidden">
      طباعة الفاتورة
    </button>
  );
}
