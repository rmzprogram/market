import Link from "next/link";
import { Wallet, ShoppingCart, Receipt, TrendingUp, TrendingDown, AlertTriangle, ArrowLeft, PiggyBank } from "lucide-react";
import { getDashboard } from "@/lib/analytics";
import { formatDate, formatNumber, formatPrice, orderNumber } from "@/lib/format";
import { PageHeader, StatCard } from "@/components/admin/ui";
import { SalesChart } from "@/components/admin/sales-chart";
import { StatusBadge } from "@/components/admin/status-badge";
import { ProductImage } from "@/components/ui/product-image";

function Change({ value }: { value: number | null }) {
  if (value == null) return <span>آخر 30 يوم</span>;
  const up = value >= 0;
  return (
    <span className={`inline-flex items-center gap-1 font-medium ${up ? "text-emerald-600" : "text-rose-600"}`}>
      {up ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
      {Math.abs(value).toFixed(1)}٪ <span className="font-normal text-zinc-500">عن الفترة السابقة</span>
    </span>
  );
}

export default async function DashboardPage() {
  const d = await getDashboard(30);
  const totalMethods = d.methods.reduce((s, m) => s + m.n, 0) || 1;
  const hour = Number(new Intl.DateTimeFormat("en", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Riyadh" }).format(new Date()));

  return (
    <>
      <PageHeader
        title={hour < 12 ? "صباح الخير 👋" : "مساء الخير 👋"}
        subtitle="نظرة عامة على أداء متجرك خلال آخر 30 يومًا"
        action={
          d.toProcess > 0 && (
            <Link href="/admin/orders?status=paid" className="btn-primary">
              {d.toProcess} طلبات بانتظار التجهيز <ArrowLeft className="size-4" />
            </Link>
          )
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="المبيعات" value={formatPrice(d.revenue)} icon={Wallet} hint={<Change value={d.revenueChange} />} />
        <StatCard label="عدد الطلبات" value={formatNumber(d.orders)} icon={ShoppingCart} tone="sky" hint={<Change value={d.ordersChange} />} />
        <StatCard label="متوسط قيمة الطلب" value={formatPrice(d.aov)} icon={Receipt} tone="accent" hint="شامل الضريبة والشحن" />
        <StatCard label="إجمالي الربح التقديري" value={formatPrice(d.grossProfit)} icon={PiggyBank} tone="primary" hint="المبيعات بعد الضريبة − تكلفة المنتجات" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="card p-5 xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-bold">المبيعات اليومية</h2>
            <span className="text-xs text-zinc-500">آخر 14 يوم</span>
          </div>
          <SalesChart data={d.series} />
        </section>

        <section className="card p-5">
          <h2 className="mb-4 font-bold">طرق الدفع</h2>
          <ul className="space-y-4">
            {d.methods.map((m) => {
              const pct = Math.round((m.n / totalMethods) * 100);
              return (
                <li key={m.method ?? "-"}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="font-medium">{m.method ?? "غير محدد"}</span>
                    <span className="text-zinc-500 tabular-nums">{m.n} · {pct}٪</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
                    <div className="h-full rounded-full bg-primary-600" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="card xl:col-span-2">
          <div className="flex items-center justify-between p-5 pb-3">
            <h2 className="font-bold">أحدث الطلبات</h2>
            <Link href="/admin/orders" className="text-sm font-medium text-primary-700">عرض الكل</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-sm">
              <tbody className="divide-y divide-zinc-100">
                {d.recent.map((o) => (
                  <tr key={o.id} className="hover:bg-zinc-50">
                    <td className="px-5 py-3"><Link href={`/admin/orders/${o.id}`} className="font-semibold text-primary-700">{orderNumber(o.number)}</Link></td>
                    <td className="px-5 py-3">{o.customerName}</td>
                    <td className="px-5 py-3 text-zinc-500">{formatDate(o.createdAt, true)}</td>
                    <td className="px-5 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-5 py-3 text-end font-semibold">{formatPrice(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-4 font-bold">الأكثر مبيعًا</h2>
            <ul className="space-y-3">
              {d.top.map((p, i) => (
                <li key={p.name} className="flex items-center gap-3">
                  <span className="w-4 text-sm font-bold text-zinc-400">{i + 1}</span>
                  <div className="size-10 shrink-0 overflow-hidden rounded-lg bg-zinc-100"><ProductImage src={p.image} alt={p.name} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-zinc-500">{p.qty} قطعة</p>
                  </div>
                  <span className="text-sm font-semibold">{formatPrice(p.revenue)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 font-bold"><AlertTriangle className="size-4.5 text-amber-500" /> تنبيهات المخزون</h2>
            {d.lowStock.length === 0 ? (
              <p className="text-sm text-zinc-500">المخزون بحالة جيدة ✓</p>
            ) : (
              <ul className="space-y-2.5">
                {d.lowStock.map((p) => (
                  <li key={p.id} className="flex items-center justify-between text-sm">
                    <Link href={`/admin/products/${p.id}`} className="truncate hover:text-primary-700">{p.name}</Link>
                    <span className={`badge ${p.stock === 0 ? "bg-rose-50 text-rose-700 ring-rose-600/20" : "bg-amber-50 text-amber-700 ring-amber-600/20"}`}>
                      {p.stock === 0 ? "نفد" : `${p.stock} متبقي`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
