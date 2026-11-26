import type { Metadata } from "next";
import { CartView } from "@/components/store/cart-view";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "سلة المشتريات" };

export default async function CartPage() {
  const s = await getSettings();
  return (
    <div className="container-page py-10">
      <h1 className="mb-8 text-3xl font-bold">سلة المشتريات</h1>
      <CartView freeShippingThreshold={s.freeShippingThreshold} />
    </div>
  );
}
