import "server-only";
import { db, settings } from "@/db";
import { eq } from "drizzle-orm";

export type StoreSettings = {
  vatRate: number; // نسبة مئوية
  shippingFee: number; // هللة
  freeShippingThreshold: number; // هللة (0 = معطل)
  announcement: string;
  lowStockThreshold: number;
};

export const defaultSettings: StoreSettings = {
  vatRate: 15,
  shippingFee: 2500,
  freeShippingThreshold: 30000,
  announcement: "شحن مجاني للطلبات فوق 300 ر.س 🚚 | استخدم كود RUKN10 لخصم 10٪",
  lowStockThreshold: 5,
};

export async function getSettings(): Promise<StoreSettings> {
  const row = await db.query.settings.findFirst({ where: eq(settings.key, "store") });
  return { ...defaultSettings, ...((row?.value as Partial<StoreSettings>) ?? {}) };
}

export async function saveSettings(value: StoreSettings) {
  await db
    .insert(settings)
    .values({ key: "store", value })
    .onConflictDoUpdate({ target: settings.key, set: { value } });
}
