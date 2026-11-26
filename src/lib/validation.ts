import { z } from "zod";

export const checkoutSchema = z.object({
  name: z.string().trim().min(3, "الاسم قصير جدًا").max(80),
  email: z.email("البريد الإلكتروني غير صحيح"),
  phone: z
    .string()
    .trim()
    .regex(/^(05\d{8}|\+9665\d{8}|9665\d{8})$/, "رقم الجوال يجب أن يكون بصيغة 05XXXXXXXX"),
  city: z.string().min(2, "اختر المدينة"),
  district: z.string().trim().min(2, "أدخل الحي"),
  street: z.string().trim().min(3, "أدخل الشارع ورقم المبنى"),
  notes: z.string().max(300).optional().default(""),
  couponCode: z.string().max(40).optional().default(""),
  items: z
    .array(z.object({ productId: z.number().int().positive(), quantity: z.number().int().min(1).max(50) }))
    .min(1, "السلة فارغة"),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;

export const productSchema = z.object({
  name: z.string().trim().min(2, "اسم المنتج مطلوب"),
  slug: z.string().trim().min(2, "الرابط المختصر مطلوب"),
  sku: z.string().trim().min(2, "رمز SKU مطلوب"),
  description: z.string().trim().default(""),
  price: z.coerce.number().positive("السعر يجب أن يكون أكبر من صفر"),
  compareAtPrice: z.coerce.number().min(0).optional(),
  costPrice: z.coerce.number().min(0).optional(),
  stock: z.coerce.number().int().min(0),
  categoryId: z.coerce.number().int().optional(),
  images: z.string().default(""),
  featured: z.boolean(),
  active: z.boolean(),
});

export const couponSchema = z.object({
  code: z.string().trim().min(3, "الكود قصير").max(30).toUpperCase(),
  type: z.enum(["percent", "fixed"]),
  value: z.coerce.number().positive("القيمة مطلوبة"),
  minSubtotal: z.coerce.number().min(0).default(0),
  maxUses: z.coerce.number().int().min(1).optional(),
  expiresAt: z.string().optional(),
});
