"use server";

import { db, products } from "@/db";
import { and, eq, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";
import { createOrder, markOrderPaid } from "@/lib/orders";
import { findValidCoupon } from "@/lib/coupons";
import { calcTotals, type Totals } from "@/lib/pricing";
import { getSettings } from "@/lib/settings";
import { demoPaymentsEnabled } from "@/lib/moyasar";
import type { CheckoutInput } from "@/lib/validation";
import { orders } from "@/db";

type Line = { productId: number; quantity: number };

export type Quote = {
  totals: Totals;
  couponCode: string | null;
  couponError: string | null;
  lines: { productId: number; price: number; stock: number; name: string }[];
};

/** تسعير السلة من الخادم بأسعار القاعدة الحالية */
export async function quoteAction(items: Line[], couponCode?: string): Promise<Quote> {
  const ids = items.map((i) => i.productId).filter((n) => Number.isInteger(n));
  const rows = ids.length
    ? await db.select().from(products).where(and(inArray(products.id, ids), eq(products.active, true)))
    : [];
  const map = new Map(rows.map((r) => [r.id, r]));
  const subtotal = items.reduce((s, i) => s + (map.get(i.productId)?.price ?? 0) * Math.max(1, i.quantity), 0);
  const settings = await getSettings();

  let coupon = null;
  let couponError: string | null = null;
  if (couponCode?.trim()) {
    const res = await findValidCoupon(couponCode, subtotal);
    if (res.ok) coupon = res.coupon;
    else couponError = res.error;
  }
  return {
    totals: calcTotals(subtotal, { coupon, ...settings }),
    couponCode: coupon?.code ?? null,
    couponError,
    lines: rows.map((r) => ({ productId: r.id, price: r.price, stock: r.stock, name: r.name })),
  };
}

export async function placeOrderAction(input: CheckoutInput) {
  const res = await createOrder(input);
  if (!res.ok) return { error: res.error };
  redirect(`/checkout/pay/${res.orderId}`);
}

/** محاكاة الدفع — متاحة فقط في وضع العرض (بدون مفاتيح ميسر) */
export async function simulatePaymentAction(orderId: string, method: string) {
  if (!demoPaymentsEnabled()) throw new Error("محاكاة الدفع غير مفعّلة");
  const order = await db.query.orders.findFirst({ where: eq(orders.id, orderId) });
  if (!order) throw new Error("الطلب غير موجود");
  await markOrderPaid(order.id, { id: `demo_${Date.now()}`, method });
  redirect(`/orders/${order.id}?paid=1`);
}
