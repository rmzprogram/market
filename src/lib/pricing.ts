/** حساب إجماليات الطلب — دالة نقية تُستخدم في الواجهة والخادم معًا */
export type CouponInfo = { code: string; type: "percent" | "fixed"; value: number; minSubtotal: number };

export type Totals = {
  subtotal: number;
  discount: number;
  shipping: number;
  vat: number;
  total: number;
};

export function calcTotals(
  subtotal: number,
  opts: {
    coupon?: CouponInfo | null;
    shippingFee: number;
    freeShippingThreshold: number;
    vatRate: number;
  },
): Totals {
  let discount = 0;
  if (opts.coupon && subtotal >= opts.coupon.minSubtotal) {
    discount =
      opts.coupon.type === "percent"
        ? Math.round((subtotal * opts.coupon.value) / 100)
        : opts.coupon.value;
    discount = Math.min(discount, subtotal);
  }
  const afterDiscount = subtotal - discount;
  const freeShip = opts.freeShippingThreshold > 0 && afterDiscount >= opts.freeShippingThreshold;
  const shipping = subtotal === 0 || freeShip ? 0 : opts.shippingFee;
  const total = afterDiscount + shipping;
  // الأسعار شاملة الضريبة: نستخرج قيمة الضريبة المتضمنة
  const vat = Math.round((total * opts.vatRate) / (100 + opts.vatRate));
  return { subtotal, discount, shipping, vat, total };
}
