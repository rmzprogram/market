import { count, desc, inArray, max, sql, sum } from "drizzle-orm";
import { db, orders } from "@/db";
import { revenueStatuses } from "@/lib/status";
import { formatDate, formatPrice } from "@/lib/format";
import { PageHeader, Table, Th, Td } from "@/components/admin/ui";

export default async function Customers() {
  const rows = await db
    .select({
      email: orders.customerEmail,
      name: max(orders.customerName),
      phone: max(orders.customerPhone),
      city: sql<string>`max(${orders.shippingAddress}->>'city')`,
      orders: count(),
      spent: sum(orders.total).mapWith(Number),
      last: max(orders.createdAt),
    })
    .from(orders)
    .where(inArray(orders.status, revenueStatuses))
    .groupBy(orders.customerEmail)
    .orderBy(desc(sum(orders.total)));

  return (
    <>
      <PageHeader title="العملاء" subtitle={`${rows.length} عميل قام بالشراء · مرتبون حسب إجمالي الإنفاق`} />
      <Table>
        <thead>
          <tr><Th>العميل</Th><Th>الجوال</Th><Th>المدينة</Th><Th>الطلبات</Th><Th>إجمالي الإنفاق</Th><Th>آخر طلب</Th></tr>
        </thead>
        <tbody>
          {rows.map((c, i) => (
            <tr key={c.email} className="hover:bg-zinc-50/60">
              <Td>
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-primary-50 text-sm font-bold text-primary-700">{c.name?.charAt(0)}</span>
                  <div>
                    <p className="font-medium">{c.name} {i < 3 && <span className="badge ms-1 bg-accent-50 text-accent-600 ring-accent-400/30">VIP</span>}</p>
                    <p className="text-xs text-zinc-400">{c.email}</p>
                  </div>
                </div>
              </Td>
              <Td className="text-zinc-600"><span dir="ltr">{c.phone}</span></Td>
              <Td className="text-zinc-600">{c.city}</Td>
              <Td>{c.orders}</Td>
              <Td className="font-semibold">{formatPrice(c.spent)}</Td>
              <Td className="text-zinc-600">{c.last ? formatDate(c.last) : "—"}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
