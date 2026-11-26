"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, products, orders, coupons, categories, type OrderStatus } from "@/db";
import { requireAdmin } from "@/lib/session";
import { productSchema, couponSchema } from "@/lib/validation";
import { toHalalas, slugify } from "@/lib/format";
import { saveSettings, type StoreSettings } from "@/lib/settings";
import { refundPayment, moyasarEnabled } from "@/lib/moyasar";
import { orderStatus } from "@/db/schema";

export type FormState = { error?: string; ok?: string } | null;

// ───────── المنتجات ─────────
export async function saveProductAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(formData.get("id")) || null;
  const parsed = productSchema.safeParse({
    ...Object.fromEntries(formData),
    compareAtPrice: formData.get("compareAtPrice") || undefined,
    costPrice: formData.get("costPrice") || undefined,
    categoryId: formData.get("categoryId") || undefined,
    featured: formData.get("featured") === "on",
    active: formData.get("active") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const v = parsed.data;
  const values = {
    name: v.name,
    slug: slugify(v.slug),
    sku: v.sku.toUpperCase(),
    description: v.description,
    price: toHalalas(v.price),
    compareAtPrice: v.compareAtPrice ? toHalalas(v.compareAtPrice) : null,
    costPrice: v.costPrice ? toHalalas(v.costPrice) : null,
    stock: v.stock,
    categoryId: v.categoryId ?? null,
    images: v.images.split("\n").map((s) => s.trim()).filter(Boolean),
    featured: v.featured,
    active: v.active,
    updatedAt: new Date(),
  };
  try {
    if (id) await db.update(products).set(values).where(eq(products.id, id));
    else await db.insert(products).values(values);
  } catch (e) {
    if (String(e).includes("unique")) return { error: "الرابط المختصر أو رمز SKU مستخدم مسبقًا" };
    throw e;
  }
  revalidatePath("/", "layout");
  redirect("/admin/products?saved=1");
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();
  await db.delete(products).where(eq(products.id, Number(formData.get("id"))));
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function toggleProductAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const active = formData.get("active") === "true";
  await db.update(products).set({ active: !active }).where(eq(products.id, id));
  revalidatePath("/admin/products");
}

// ───────── الطلبات ─────────
export async function updateOrderAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as OrderStatus;
  if (!orderStatus.enumValues.includes(status)) return { error: "حالة غير صالحة" };
  const trackingNumber = String(formData.get("trackingNumber") ?? "").trim() || null;
  await db.update(orders).set({ status, trackingNumber, updatedAt: new Date() }).where(eq(orders.id, id));
  revalidatePath(`/admin/orders/${id}`);
  return { ok: "تم تحديث الطلب" };
}

export async function refundOrderAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(formData.get("id"));
  const order = await db.query.orders.findFirst({ where: eq(orders.id, id) });
  if (!order?.paymentId) return { error: "لا توجد عملية دفع مرتبطة" };
  if (order.status === "refunded") return { error: "تم استرجاع الطلب مسبقًا" };
  if (moyasarEnabled() && !order.paymentId.startsWith("demo_")) {
    try {
      await refundPayment(order.paymentId);
    } catch (e) {
      return { error: (e as Error).message };
    }
  }
  await db.update(orders).set({ status: "refunded", updatedAt: new Date() }).where(eq(orders.id, id));
  revalidatePath(`/admin/orders/${id}`);
  return { ok: "تم استرجاع المبلغ للعميل" };
}

// ───────── الكوبونات ─────────
export async function createCouponAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = couponSchema.safeParse({
    ...Object.fromEntries(formData),
    maxUses: formData.get("maxUses") || undefined,
    expiresAt: formData.get("expiresAt") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const v = parsed.data;
  if (v.type === "percent" && v.value > 100) return { error: "النسبة لا يمكن أن تتجاوز 100٪" };
  try {
    await db.insert(coupons).values({
      code: v.code,
      type: v.type,
      value: v.type === "percent" ? Math.round(v.value) : toHalalas(v.value),
      minSubtotal: toHalalas(v.minSubtotal),
      maxUses: v.maxUses ?? null,
      expiresAt: v.expiresAt ? new Date(v.expiresAt) : null,
    });
  } catch (e) {
    if (String(e).includes("unique")) return { error: "الكود مستخدم مسبقًا" };
    throw e;
  }
  revalidatePath("/admin/coupons");
  return { ok: "تم إنشاء الكوبون" };
}

export async function toggleCouponAction(formData: FormData) {
  await requireAdmin();
  await db.update(coupons).set({ active: formData.get("active") !== "true" }).where(eq(coupons.id, Number(formData.get("id"))));
  revalidatePath("/admin/coupons");
}

export async function deleteCouponAction(formData: FormData) {
  await requireAdmin();
  await db.delete(coupons).where(eq(coupons.id, Number(formData.get("id"))));
  revalidatePath("/admin/coupons");
}

// ───────── التصنيفات ─────────
export async function createCategoryAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const slug = slugify(String(formData.get("slug") || name));
  if (name.length < 2) return { error: "اسم التصنيف مطلوب" };
  try {
    await db.insert(categories).values({
      name,
      slug,
      description: String(formData.get("description") ?? "") || null,
      image: String(formData.get("image") ?? "") || null,
      sortOrder: Number(formData.get("sortOrder")) || 0,
    });
  } catch (e) {
    if (String(e).includes("unique")) return { error: "الرابط المختصر مستخدم مسبقًا" };
    throw e;
  }
  revalidatePath("/", "layout");
  return { ok: "تمت إضافة التصنيف" };
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  await db.delete(categories).where(eq(categories.id, Number(formData.get("id"))));
  revalidatePath("/", "layout");
}

// ───────── الإعدادات ─────────
export async function saveSettingsAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const num = (k: string) => Number(formData.get(k) ?? 0);
  const s: StoreSettings = {
    vatRate: Math.min(100, Math.max(0, num("vatRate"))),
    shippingFee: toHalalas(num("shippingFee")),
    freeShippingThreshold: toHalalas(num("freeShippingThreshold")),
    announcement: String(formData.get("announcement") ?? "").slice(0, 200),
    lowStockThreshold: Math.max(0, Math.round(num("lowStockThreshold"))),
  };
  if ([s.vatRate, s.shippingFee, s.freeShippingThreshold].some((n) => Number.isNaN(n))) return { error: "قيم غير صالحة" };
  await saveSettings(s);
  revalidatePath("/", "layout");
  return { ok: "تم حفظ الإعدادات" };
}
