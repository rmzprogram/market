import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowRight, ExternalLink, Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { db, orders } from "@/db";
import { formatDate, formatPrice, orderNumber } from "@/lib/format";
import { StatusBadge } from "@/components/admin/status-badge";
import { OrderActions } from "@/components/admin/order-actions";
import { ProductImage } from "@/components/ui/product-image";

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const order = await db.query.orders.findFirst({ where: eq(orders.id, id), with: { items: true } });
  if (!order) notFound();
  const wa = order.customerPhone.replace(/^0/, "966").replace(/^\+/, "");

  return (
    <>
      <Link href="/admin/orders" className="mb-4 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-ink"><ArrowRight className="size-4" /> الطلبات</Link>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">طلب {orderNumber(order.number)}</h1>
          <StatusBadge status={order.status} />
        </div>
        <Link href={`/orders/${order.id}`} target="_blank" className="btn-outline"><ExternalLink className="size-4" /> صفحة العميل / الفاتورة</Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <section className="card">
            <h2 className="border-b border-zinc-100 p-5 font-bold">المنتجات</h2>
            <ul className="divide-y divide-zinc-100">
              {order.items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 p-5">
                  <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-zinc-100"><ProductImage src={i.image} alt={i.name} /></div>
                  <div className="flex-1">
                    {i.productId ? <Link href={`/admin/products/${i.productId}`} className="font-medium hover:text-primary-700">{i.name}</Link> : <p className="font-medium">{i.name}</p>}
                    <p className="text-xs text-zinc-400" dir="ltr">{i.sku}</p>
                  </div>
                  <span className="text-sm text-zinc-500">{formatPrice(i.price)} × {i.quantity}</span>
                  <span className="w-24 text-end font-semibold">{formatPrice(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-zinc-100 bg-zinc-50/50 p-5 text-sm">
              <div className="flex justify-between"><dt className="text-zinc-500">المجموع الفرعي</dt><dd>{formatPrice(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>خصم ({order.couponCode})</dt><dd>- {formatPrice(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-zinc-500">الشحن</dt><dd>{order.shipping ? formatPrice(order.shipping) : "مجاني"}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">ضريبة القيمة المضافة (متضمنة)</dt><dd>{formatPrice(order.vat)}</dd></div>
              <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-bold"><dt>الإجمالي</dt><dd>{formatPrice(order.total)}</dd></div>
            </dl>
          </section>

          <section className="card grid gap-6 p-5 sm:grid-cols-2">
            <div className="space-y-2 text-sm">
              <h2 className="mb-3 font-bold">العميل</h2>
              <p className="font-medium">{order.customerName}</p>
              <p className="flex items-center gap-2 text-zinc-600"><Phone className="size-4" /><a href={`tel:${order.customerPhone}`} dir="ltr">{order.customerPhone}</a></p>
              <p className="flex items-center gap-2 text-zinc-600"><Mail className="size-4" /><a href={`mailto:${order.customerEmail}`}>{order.customerEmail}</a></p>
              <a href={`https://wa.me/${wa}`} target="_blank" className="btn-outline mt-2 py-2 text-emerald-700"><MessageCircle className="size-4" /> مراسلة واتساب</a>
            </div>
            <div className="space-y-2 text-sm">
              <h2 className="mb-3 font-bold">عنوان الشحن</h2>
              <p className="flex items-start gap-2 text-zinc-600"><MapPin className="mt-0.5 size-4 shrink-0" />
                {order.shippingAddress.city}، حي {order.shippingAddress.district}، {order.shippingAddress.street}
              </p>
              {order.shippingAddress.notes && <p className="rounded-lg bg-amber-50 p-2 text-amber-800">📝 {order.shippingAddress.notes}</p>}
            </div>
          </section>

          <section className="card p-5 text-sm">
            <h2 className="mb-3 font-bold">الدفع</h2>
            <dl className="grid gap-3 sm:grid-cols-3">
              <div><dt className="text-zinc-500">طريقة الدفع</dt><dd className="font-medium">{order.paymentMethod ?? "—"}</dd></div>
              <div><dt className="text-zinc-500">رقم العملية (ميسر)</dt><dd className="truncate font-mono text-xs" dir="ltr">{order.paymentId ?? "—"}</dd></div>
              <div><dt className="text-zinc-500">تاريخ الدفع</dt><dd className="font-medium">{order.paidAt ? formatDate(order.paidAt, true) : "—"}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-zinc-400">تاريخ الإنشاء: {formatDate(order.createdAt, true)}</p>
          </section>
        </div>
        <OrderActions order={order} />
      </div>
    </>
  );
}
