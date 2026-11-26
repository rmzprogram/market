import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { CheckCircle2, Clock, Package, Truck, Home, XCircle, CreditCard } from "lucide-react";
import { db, orders, type OrderStatus } from "@/db";
import { formatDate, formatPrice, orderNumber } from "@/lib/format";
import { statusMeta } from "@/lib/status";
import { storeConfig } from "@/lib/config";
import { zatcaQrSvg } from "@/lib/zatca";
import { ProductImage } from "@/components/ui/product-image";
import { ClearCart, PrintButton } from "@/components/store/order-success";

export const metadata: Metadata = { title: "تفاصيل الطلب", robots: { index: false } };

const timeline: { status: OrderStatus; label: string; icon: typeof Clock }[] = [
  { status: "paid", label: "تم الدفع", icon: CreditCard },
  { status: "processing", label: "قيد التجهيز", icon: Package },
  { status: "shipped", label: "تم الشحن", icon: Truck },
  { status: "delivered", label: "تم التوصيل", icon: Home },
];
const rank: Partial<Record<OrderStatus, number>> = { paid: 0, processing: 1, shipped: 2, delivered: 3 };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ paid?: string }> }) {
  const { id } = await params;
  const { paid } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const order = await db.query.orders.findFirst({ where: eq(orders.id, id), with: { items: true } });
  if (!order) notFound();

  const isPaid = order.paidAt != null && order.status !== "pending";
  const current = rank[order.status] ?? -1;
  const qr = isPaid
    ? await zatcaQrSvg({ seller: storeConfig.name, vatNumber: storeConfig.vatNumber, timestamp: order.paidAt!, total: order.total, vat: order.vat })
    : null;

  return (
    <div className="container-page max-w-4xl py-10">
      {paid && isPaid && <ClearCart />}

      {paid && isPaid ? (
        <div className="mb-8 flex flex-col items-center text-center print:hidden">
          <div className="mb-4 grid size-20 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
            <CheckCircle2 className="size-11" strokeWidth={1.6} />
          </div>
          <h1 className="text-3xl font-bold">شكرًا لك، {order.customerName.split(" ")[0]}! 🎉</h1>
          <p className="mt-2 text-zinc-500">تم استلام طلبك بنجاح وسنرسل لك تحديثات الشحن على {order.customerEmail}</p>
        </div>
      ) : (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold">طلب {orderNumber(order.number)}</h1>
          <span className={`badge text-sm ${statusMeta[order.status].className}`}>{statusMeta[order.status].label}</span>
        </div>
      )}

      {order.status === "pending" && (
        <div className="card mb-6 flex flex-wrap items-center justify-between gap-4 border-amber-200 bg-amber-50 p-5">
          <p className="text-amber-800">هذا الطلب بانتظار إتمام الدفع.</p>
          <Link href={`/checkout/pay/${order.id}`} className="btn-primary">إكمال الدفع</Link>
        </div>
      )}

      {(order.status === "cancelled" || order.status === "refunded") && (
        <div className="card mb-6 flex items-center gap-3 border-rose-200 bg-rose-50 p-5 text-rose-800">
          <XCircle className="size-5" /> {order.status === "cancelled" ? "تم إلغاء هذا الطلب." : "تم استرجاع مبلغ هذا الطلب."}
        </div>
      )}

      {current >= 0 && (
        <div className="card mb-6 p-6 print:hidden">
          <ol className="flex items-start">
            {timeline.map((s, i) => {
              const done = i <= current;
              return (
                <li key={s.status} className="flex flex-1 items-start last:flex-none">
                  <div className="flex w-16 flex-col items-center gap-2 text-center">
                    <span className={`grid size-11 place-items-center rounded-full ${done ? "bg-primary-700 text-white" : "bg-zinc-100 text-zinc-400"}`}>
                      <s.icon className="size-5" />
                    </span>
                    <span className={`text-xs ${done ? "font-semibold" : "text-zinc-500"}`}>{s.label}</span>
                  </div>
                  {i < timeline.length - 1 && <div className={`mt-5.5 h-0.5 flex-1 ${i < current ? "bg-primary-600" : "bg-zinc-200"}`} />}
                </li>
              );
            })}
          </ol>
          {order.trackingNumber && (
            <p className="mt-5 rounded-xl bg-zinc-50 p-3 text-center text-sm">
              رقم التتبع لدى شركة الشحن: <b dir="ltr" className="font-mono">{order.trackingNumber}</b>
            </p>
          )}
        </div>
      )}

      {/* الفاتورة */}
      <article className="card overflow-hidden">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-zinc-100 bg-zinc-50/60 p-6">
          <div className="space-y-1 text-sm">
            <h2 className="text-lg font-bold">{isPaid ? "فاتورة ضريبية مبسطة" : "ملخص الطلب"}</h2>
            <p className="text-zinc-600">رقم الطلب: <b>{orderNumber(order.number)}</b></p>
            <p className="text-zinc-600">التاريخ: {formatDate(order.paidAt ?? order.createdAt, true)}</p>
            {order.paymentMethod && <p className="text-zinc-600">طريقة الدفع: {order.paymentMethod}</p>}
            <p className="text-zinc-600">{storeConfig.name} · الرقم الضريبي <span dir="ltr">{storeConfig.vatNumber}</span></p>
          </div>
          {qr && <div className="size-28 rounded-lg bg-white p-1.5 ring-1 ring-zinc-200" dangerouslySetInnerHTML={{ __html: qr }} aria-label="رمز QR للفاتورة" />}
        </header>

        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-zinc-500">
            <tr>
              <th className="p-4 text-start font-medium">المنتج</th>
              <th className="p-4 text-center font-medium">الكمية</th>
              <th className="p-4 text-end font-medium">الإجمالي</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {order.items.map((i) => (
              <tr key={i.id}>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-zinc-100 print:hidden"><ProductImage src={i.image} alt={i.name} /></div>
                    <div>
                      <p className="font-medium">{i.name}</p>
                      <p className="text-xs text-zinc-400">{formatPrice(i.price)}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-center">{i.quantity}</td>
                <td className="p-4 text-end font-semibold">{formatPrice(i.price * i.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="grid gap-6 border-t border-zinc-100 p-6 sm:grid-cols-2">
          <div className="text-sm leading-7 text-zinc-600">
            <h3 className="mb-1 font-semibold text-ink">عنوان الشحن</h3>
            <p>{order.customerName}</p>
            <p dir="ltr" className="text-end sm:text-start">{order.customerPhone}</p>
            <p>{order.shippingAddress.city}، {order.shippingAddress.district}</p>
            <p>{order.shippingAddress.street}</p>
          </div>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between text-zinc-600"><dt>المجموع الفرعي</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>الخصم {order.couponCode && `(${order.couponCode})`}</dt><dd>- {formatPrice(order.discount)}</dd></div>}
            <div className="flex justify-between text-zinc-600"><dt>الشحن</dt><dd>{order.shipping ? formatPrice(order.shipping) : "مجاني"}</dd></div>
            <div className="flex justify-between text-zinc-600"><dt>الإجمالي قبل الضريبة</dt><dd>{formatPrice(order.total - order.vat)}</dd></div>
            <div className="flex justify-between text-zinc-600"><dt>ضريبة القيمة المضافة</dt><dd>{formatPrice(order.vat)}</dd></div>
            <div className="flex justify-between border-t border-zinc-100 pt-3 text-lg font-bold"><dt>الإجمالي</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
        </div>
      </article>

      <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
        <Link href="/products" className="btn-primary">مواصلة التسوق</Link>
        {isPaid && <PrintButton />}
      </div>
    </div>
  );
}
