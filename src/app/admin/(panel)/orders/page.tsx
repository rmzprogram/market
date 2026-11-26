import Link from "next/link";
import { and, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { Search, Download } from "lucide-react";
import { db, orders, type OrderStatus } from "@/db";
import { orderStatus } from "@/db/schema";
import { formatDate, formatPrice, orderNumber, cn } from "@/lib/format";
import { statusMeta } from "@/lib/status";
import { PageHeader, Table, Th, Td, Empty } from "@/components/admin/ui";
import { StatusBadge } from "@/components/admin/status-badge";

const PAGE = 20;

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  const sp = await searchParams;
  const status = orderStatus.enumValues.includes(sp.status as OrderStatus) ? (sp.status as OrderStatus) : undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const conds: SQL[] = [];
  if (status) conds.push(eq(orders.status, status));
  if (sp.q) {
    const t = `%${sp.q}%`;
    conds.push(or(ilike(orders.customerName, t), ilike(orders.customerPhone, t), ilike(orders.customerEmail, t), sql`(${orders.number} + 10000)::text like ${sp.q.replace(/\D/g, "") + "%"}`)!);
  }
  const where = conds.length ? and(...conds) : undefined;

  const [rows, [{ total }], counts] = await Promise.all([
    db.query.orders.findMany({ where, orderBy: desc(orders.createdAt), limit: PAGE, offset: (page - 1) * PAGE, with: { items: { columns: { quantity: true } } } }),
    db.select({ total: count() }).from(orders).where(where),
    db.select({ status: orders.status, n: count() }).from(orders).groupBy(orders.status),
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const all = counts.reduce((s, c) => s + c.n, 0);
  const pages = Math.ceil(total / PAGE);
  const link = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    Object.entries({ status: sp.status, q: sp.q, ...patch }).forEach(([k, v]) => v && p.set(k, v));
    return `/admin/orders?${p}`;
  };

  return (
    <>
      <PageHeader
        title="الطلبات"
        subtitle={`${all} طلب`}
        action={<a href={`/admin/orders/export${status ? `?status=${status}` : ""}`} className="btn-outline"><Download className="size-4" /> تصدير CSV</a>}
      />
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        <Tab href={link({ status: undefined, page: undefined })} active={!status} label="الكل" n={all} />
        {orderStatus.enumValues.map((s) => (
          <Tab key={s} href={link({ status: s, page: undefined })} active={status === s} label={statusMeta[s].label} n={countMap[s] ?? 0} />
        ))}
      </div>
      <form className="relative mb-4 max-w-sm">
        {status && <input type="hidden" name="status" value={status} />}
        <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
        <input name="q" defaultValue={sp.q} placeholder="رقم الطلب، الاسم، الجوال..." className="input ps-9" />
      </form>
      {rows.length === 0 ? (
        <Empty text="لا توجد طلبات" />
      ) : (
        <Table>
          <thead>
            <tr><Th>الطلب</Th><Th>العميل</Th><Th>التاريخ</Th><Th>المنتجات</Th><Th>الدفع</Th><Th>الحالة</Th><Th className="text-end">الإجمالي</Th></tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id} className="hover:bg-zinc-50/60">
                <Td><Link href={`/admin/orders/${o.id}`} className="font-semibold text-primary-700 hover:underline">{orderNumber(o.number)}</Link></Td>
                <Td>
                  <p className="font-medium">{o.customerName}</p>
                  <p className="text-xs text-zinc-400" dir="ltr">{o.customerPhone}</p>
                </Td>
                <Td className="whitespace-nowrap text-zinc-600">{formatDate(o.createdAt, true)}</Td>
                <Td className="text-zinc-600">{o.items.reduce((s, i) => s + i.quantity, 0)} قطعة</Td>
                <Td className="text-zinc-600">{o.paymentMethod ?? "—"}</Td>
                <Td><StatusBadge status={o.status} /></Td>
                <Td className="text-end font-semibold whitespace-nowrap">{formatPrice(o.total)}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={link({ page: String(n) })} className={cn("grid size-9 place-items-center rounded-lg text-sm", n === page ? "bg-primary-700 text-white" : "bg-white ring-1 ring-zinc-200 hover:bg-zinc-50")}>{n}</Link>
          ))}
        </div>
      )}
    </>
  );
}

function Tab({ href, active, label, n }: { href: string; active: boolean; label: string; n: number }) {
  return (
    <Link href={href} className={cn("flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition", active ? "bg-ink text-white" : "bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-50")}>
      {label} <span className={cn("rounded-md px-1.5 text-xs", active ? "bg-white/20" : "bg-zinc-100")}>{n}</span>
    </Link>
  );
}
