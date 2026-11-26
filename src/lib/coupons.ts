import "server-only";
import { db, coupons } from "@/db";
import { eq, sql } from "drizzle-orm";
import type { CouponInfo } from "./pricing";

export async function findValidCoupon(
  rawCode: string,
  subtotal: number,
): Promise<{ ok: true; coupon: CouponInfo } | { ok: false; error: string }> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { ok: false, error: "أدخل كود الخصم" };
  const c = await db.query.coupons.findFirst({ where: eq(sql`upper(${coupons.code})`, code) });
  if (!c || !c.active) return { ok: false, error: "كود الخصم غير صالح" };
  if (c.expiresAt && c.expiresAt < new Date()) return { ok: false, error: "انتهت صلاحية كود الخصم" };
  if (c.maxUses != null && c.usedCount >= c.maxUses) return { ok: false, error: "تم استنفاد كود الخصم" };
  if (subtotal < c.minSubtotal)
    return { ok: false, error: `الحد الأدنى لاستخدام الكود ${c.minSubtotal / 100} ر.س` };
  return { ok: true, coupon: { code: c.code, type: c.type, value: c.value, minSubtotal: c.minSubtotal } };
}
