import "server-only";
import { db, orders, orderItems, products, coupons } from "@/db";
import { and, eq, inArray, sql } from "drizzle-orm";
import { getSettings } from "./settings";
import { findValidCoupon } from "./coupons";
import { calcTotals } from "./pricing";
import { fetchPayment, paymentMethodLabel } from "./moyasar";
import { checkoutSchema, type CheckoutInput } from "./validation";

export type CreateOrderResult = { ok: true; orderId: string } | { ok: false; error: string };

/** إنشاء طلب بانتظار الدفع. الأسعار تُعاد قراءتها من القاعدة — لا نثق بأسعار المتصفح */
export async function createOrder(input: CheckoutInput): Promise<CreateOrderResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  const data = parsed.data;

  const ids = [...new Set(data.items.map((i) => i.productId))];
  const rows = await db.select().from(products).where(and(inArray(products.id, ids), eq(products.active, true)));
  const map = new Map(rows.map((p) => [p.id, p]));

  const lines = [];
  for (const item of data.items) {
    const p = map.get(item.productId);
    if (!p) return { ok: false, error: "أحد المنتجات في السلة لم يعد متوفرًا" };
    if (p.stock < item.quantity) return { ok: false, error: `الكمية المتوفرة من «${p.name}» هي ${p.stock} فقط` };
    lines.push({ product: p, quantity: item.quantity });
  }

  const subtotal = lines.reduce((s, l) => s + l.product.price * l.quantity, 0);
  const settings = await getSettings();

  let coupon = null;
  if (data.couponCode) {
    const res = await findValidCoupon(data.couponCode, subtotal);
    if (!res.ok) return { ok: false, error: res.error };
    coupon = res.coupon;
  }

  const totals = calcTotals(subtotal, { coupon, ...settings });

  const [order] = await db
    .insert(orders)
    .values({
      customerName: data.name,
      customerEmail: data.email.toLowerCase(),
      customerPhone: data.phone,
      shippingAddress: { city: data.city, district: data.district, street: data.street, notes: data.notes || undefined },
      ...totals,
      couponCode: coupon?.code ?? null,
    })
    .returning({ id: orders.id });

  await db.insert(orderItems).values(
    lines.map((l) => ({
      orderId: order.id,
      productId: l.product.id,
      name: l.product.name,
      sku: l.product.sku,
      image: l.product.images[0] ?? null,
      price: l.product.price,
      quantity: l.quantity,
    })),
  );

  return { ok: true, orderId: order.id };
}

/**
 * تحويل الطلب إلى "مدفوع" بشكل ذرّي و idempotent:
 * إن استُدعيت من صفحة الرجوع ومن الـ Webhook معًا، يُنفذ الخصم من المخزون مرة واحدة فقط.
 */
export async function markOrderPaid(orderId: string, payment: { id: string; method: string }) {
  const updated = await db
    .update(orders)
    .set({ status: "paid", paymentId: payment.id, paymentMethod: payment.method, paidAt: new Date(), updatedAt: new Date() })
    .where(and(eq(orders.id, orderId), eq(orders.status, "pending")))
    .returning({ id: orders.id, couponCode: orders.couponCode });

  if (updated.length === 0) return false; // سبق تحديثه

  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  for (const item of items) {
    if (!item.productId) continue;
    await db
      .update(products)
      .set({
        stock: sql`greatest(${products.stock} - ${item.quantity}, 0)`,
        soldCount: sql`${products.soldCount} + ${item.quantity}`,
      })
      .where(eq(products.id, item.productId));
  }
  if (updated[0].couponCode) {
    await db
      .update(coupons)
      .set({ usedCount: sql`${coupons.usedCount} + 1` })
      .where(eq(coupons.code, updated[0].couponCode));
  }
  return true;
}

export type VerifyResult =
  | { ok: true; orderId: string }
  | { ok: false; orderId?: string; error: string };

/** التحقق من عملية دفع ميسر من الخادم (لا نثق بمعاملات الرابط) ثم تحديث الطلب */
export async function verifyMoyasarPayment(paymentId: string): Promise<VerifyResult> {
  const payment = await fetchPayment(paymentId);
  if (!payment) return { ok: false, error: "تعذّر العثور على عملية الدفع" };

  const orderId = payment.metadata?.order_id;
  if (!orderId) return { ok: false, error: "عملية دفع غير مرتبطة بطلب" };

  const order = await db.query.orders.findFirst({ where: eq(orders.id, orderId) });
  if (!order) return { ok: false, error: "الطلب غير موجود" };

  if (payment.status !== "paid" && payment.status !== "captured") {
    return { ok: false, orderId, error: payment.source?.message || "لم تكتمل عملية الدفع" };
  }
  if (payment.amount !== order.total || payment.currency !== "SAR") {
    return { ok: false, orderId, error: "مبلغ الدفع لا يطابق قيمة الطلب" };
  }

  if (order.status === "pending") {
    await markOrderPaid(order.id, { id: payment.id, method: paymentMethodLabel(payment) });
  }
  return { ok: true, orderId };
}
