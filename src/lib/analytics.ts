import "server-only";
import { db, orders, orderItems, products } from "@/db";
import { and, count, desc, gte, inArray, sql, sum, lte, eq, asc } from "drizzle-orm";
import { revenueStatuses } from "./status";

const DAY = 86400000;

export async function getDashboard(days = 30) {
  const since = new Date(Date.now() - days * DAY);
  const prevSince = new Date(Date.now() - 2 * days * DAY);
  const paid = inArray(orders.status, revenueStatuses);

  const [[cur], [prev], [toProcess], daily, top, lowStock, recent, methods, [profit]] = await Promise.all([
    db.select({ revenue: sum(orders.total).mapWith(Number), orders: count(), vat: sum(orders.vat).mapWith(Number) }).from(orders).where(and(paid, gte(orders.createdAt, since))),
    db.select({ revenue: sum(orders.total).mapWith(Number), orders: count() }).from(orders).where(and(paid, gte(orders.createdAt, prevSince), lte(orders.createdAt, since))),
    db.select({ value: count() }).from(orders).where(inArray(orders.status, ["paid", "processing"])),
    db
      .select({
        day: sql<string>`to_char(date_trunc('day', ${orders.createdAt} at time zone 'Asia/Riyadh'), 'YYYY-MM-DD')`,
        revenue: sum(orders.total).mapWith(Number),
        orders: count(),
      })
      .from(orders)
      .where(and(paid, gte(orders.createdAt, new Date(Date.now() - 14 * DAY))))
      .groupBy(sql`1`)
      .orderBy(sql`1`),
    db
      .select({
        name: orderItems.name,
        image: orderItems.image,
        qty: sum(orderItems.quantity).mapWith(Number),
        revenue: sql<number>`sum(${orderItems.price} * ${orderItems.quantity})`.mapWith(Number),
      })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(and(paid, gte(orders.createdAt, since)))
      .groupBy(orderItems.name, orderItems.image)
      .orderBy(desc(sql`4`))
      .limit(5),
    db.select().from(products).where(and(lte(products.stock, 5), eq(products.active, true))).orderBy(asc(products.stock)).limit(6),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(6),
    db
      .select({ method: orders.paymentMethod, n: count() })
      .from(orders)
      .where(and(paid, gte(orders.createdAt, since)))
      .groupBy(orders.paymentMethod)
      .orderBy(desc(count())),
    db
      .select({
        cost: sql<number>`coalesce(sum(coalesce(${products.costPrice}, 0) * ${orderItems.quantity}), 0)`.mapWith(Number),
      })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .leftJoin(products, eq(orderItems.productId, products.id))
      .where(and(paid, gte(orders.createdAt, since))),
  ]);

  // املأ الأيام الفارغة
  const map = new Map(daily.map((d) => [d.day, d]));
  const series = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * DAY);
    const key = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(d);
    return { day: key, revenue: map.get(key)?.revenue ?? 0, orders: map.get(key)?.orders ?? 0 };
  });

  const revenue = cur.revenue ?? 0;
  const netRevenue = revenue - (cur.vat ?? 0);
  return {
    revenue,
    orders: cur.orders,
    aov: cur.orders ? Math.round(revenue / cur.orders) : 0,
    grossProfit: netRevenue - profit.cost,
    revenueChange: prev.revenue ? ((revenue - prev.revenue) / prev.revenue) * 100 : null,
    ordersChange: prev.orders ? ((cur.orders - prev.orders) / prev.orders) * 100 : null,
    toProcess: toProcess.value,
    series,
    top,
    lowStock,
    recent,
    methods,
  };
}
