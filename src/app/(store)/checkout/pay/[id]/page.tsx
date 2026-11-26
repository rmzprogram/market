import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { ShieldCheck, AlertCircle } from "lucide-react";
import { db, orders } from "@/db";
import { formatPrice, orderNumber } from "@/lib/format";
import { moyasarEnabled, demoPaymentsEnabled } from "@/lib/moyasar";
import { storeConfig } from "@/lib/config";
import { MoyasarForm } from "@/components/store/moyasar-form";
import { DemoPayment } from "@/components/store/demo-payment";
import { Steps } from "@/components/store/steps";
import { ProductImage } from "@/components/ui/product-image";

export const metadata: Metadata = { title: "الدفع", robots: { index: false } };

const uuidRe = /^[0-9a-f-]{36}$/i;

export default async function PayPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { id } = await params;
  const { error } = await searchParams;
  if (!uuidRe.test(id)) notFound();
  const order = await db.query.orders.findFirst({ where: eq(orders.id, id), with: { items: true } });
  if (!order) notFound();
  if (order.status !== "pending") redirect(`/orders/${order.id}`);

  return (
    <div className="container-page py-10">
      <Steps current={2} />
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_22rem]">
        <section className="card p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-xl font-bold">الدفع الآمن</h1>
            <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-700"><ShieldCheck className="size-4" /> اتصال مشفّر</span>
          </div>
          {error && (
            <div className="mb-5 flex gap-2 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
              <AlertCircle className="size-5 shrink-0" />
              <p><b>لم تتم عملية الدفع:</b> {error}. يمكنك المحاولة مرة أخرى.</p>
            </div>
          )}
          {moyasarEnabled() ? (
            <MoyasarForm orderId={order.id} amount={order.total} description={`طلب ${orderNumber(order.number)} - ${storeConfig.name}`} storeName={storeConfig.name} />
          ) : demoPaymentsEnabled() ? (
            <DemoPayment orderId={order.id} amount={order.total} />
          ) : (
            <p className="text-rose-600">بوابة الدفع غير مهيأة. يرجى التواصل مع المتجر.</p>
          )}
        </section>
        <aside className="card h-fit space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">طلب {orderNumber(order.number)}</h2>
            <span className="text-sm text-zinc-500">{order.items.length} منتجات</span>
          </div>
          <ul className="space-y-3">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center gap-3 text-sm">
                <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-zinc-100"><ProductImage src={i.image} alt={i.name} /></div>
                <span className="flex-1">{i.name} <span className="text-zinc-400">×{i.quantity}</span></span>
                <span className="font-semibold">{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 border-t border-zinc-100 pt-4 text-sm">
            <div className="flex justify-between text-zinc-600"><dt>المجموع الفرعي</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>الخصم ({order.couponCode})</dt><dd>- {formatPrice(order.discount)}</dd></div>}
            <div className="flex justify-between text-zinc-600"><dt>الشحن</dt><dd>{order.shipping ? formatPrice(order.shipping) : "مجاني"}</dd></div>
            <div className="flex justify-between border-t border-zinc-100 pt-3 text-base font-bold"><dt>الإجمالي</dt><dd>{formatPrice(order.total)}</dd></div>
            <p className="text-xs text-zinc-500">شامل ضريبة القيمة المضافة ({formatPrice(order.vat)})</p>
          </dl>
          <div className="rounded-xl bg-zinc-50 p-3 text-xs leading-6 text-zinc-600">
            <b className="block text-ink">الشحن إلى</b>
            {order.customerName} · {order.shippingAddress.city}، {order.shippingAddress.district}، {order.shippingAddress.street}
          </div>
        </aside>
      </div>
    </div>
  );
}
