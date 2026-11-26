/**
 * إعدادات الهوية الأساسية للمتجر.
 * عند تسليم المتجر لتاجر جديد: غيّر القيم هنا + الألوان في globals.css فقط.
 */
export const storeConfig = {
  name: "رُكن",
  nameEn: "Rukn",
  tagline: "كل ما تحتاجه، بجودة تستحقها",
  description: "متجر إلكتروني متكامل للعطور والإلكترونيات والقهوة المختصة ومستلزمات المنزل، مع دفع آمن عبر مدى وأبل باي.",
  email: "support@rukn.sa",
  phone: "920000000",
  whatsapp: "966500000000",
  address: "الرياض، المملكة العربية السعودية",
  vatNumber: "300000000000003",
  crNumber: "1010000000",
  currency: "SAR",
  social: {
    x: "https://x.com",
    instagram: "https://instagram.com",
    snapchat: "https://snapchat.com",
    tiktok: "https://tiktok.com",
  },
} as const;

export const saudiCities = [
  "الرياض",
  "جدة",
  "مكة المكرمة",
  "المدينة المنورة",
  "الدمام",
  "الخبر",
  "الظهران",
  "الطائف",
  "تبوك",
  "بريدة",
  "عنيزة",
  "حائل",
  "أبها",
  "خميس مشيط",
  "جازان",
  "نجران",
  "الأحساء",
  "الجبيل",
  "ينبع",
  "القطيف",
] as const;
