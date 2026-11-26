import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { PackageSearch } from "lucide-react";
import { db, orders } from "@/db";

export const metadata: Metadata = { title: "تتبع طلبك" };

async function trackAction(formData: FormData) {
  "use server";
  const raw = String(formData.get("number") ?? "").replace(/\D/g, "");
  const phone = String(formData.get("phone") ?? "").replace(/\s/g, "");
  const n = Number(raw) - 10000;
  if (!Number.isInteger(n) || n <= 0 || !phone) redirect("/track?error=1");
  const order = await db.query.orders.findFirst({ where: and(eq(orders.number, n), eq(orders.customerPhone, phone)) });
  if (!order) redirect("/track?error=1");
  redirect(`/orders/${order.id}`);
}

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="container-page flex justify-center py-16">
      <form action={trackAction} className="card w-full max-w-md space-y-5 p-8">
        <div className="text-center">
          <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-primary-50 text-primary-700">
            <PackageSearch className="size-7" />
          </div>
          <h1 className="text-2xl font-bold">تتبع طلبك</h1>
          <p className="mt-1 text-sm text-zinc-500">أدخل رقم الطلب ورقم الجوال المستخدم عند الطلب</p>
        </div>
        {error && <p className="rounded-xl bg-rose-50 p-3 text-center text-sm text-rose-700">لم نجد طلبًا بهذه البيانات</p>}
        <div>
          <label className="label" htmlFor="number">رقم الطلب</label>
          <input id="number" name="number" className="input" placeholder="#10025" dir="ltr" required />
        </div>
        <div>
          <label className="label" htmlFor="phone">رقم الجوال</label>
          <input id="phone" name="phone" className="input" placeholder="05XXXXXXXX" dir="ltr" inputMode="tel" required />
        </div>
        <button className="btn-primary w-full py-3">تتبع الطلب</button>
      </form>
    </div>
  );
}
