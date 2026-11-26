import { desc, eq } from "drizzle-orm";
import { db, orders, type OrderStatus } from "@/db";
import { getAdmin } from "@/lib/session";
import { statusMeta } from "@/lib/status";
import { orderNumber } from "@/lib/format";

/** تصدير الطلبات CSV (يفتح في Excel مع دعم العربية) */
export async function GET(req: Request) {
  if (!(await getAdmin())) return new Response("Unauthorized", { status: 401 });
  const status = new URL(req.url).searchParams.get("status") as OrderStatus | null;
  const rows = await db.select().from(orders).where(status ? eq(orders.status, status) : undefined).orderBy(desc(orders.createdAt));
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["رقم الطلب", "التاريخ", "العميل", "الجوال", "البريد", "المدينة", "الحالة", "طريقة الدفع", "المجموع الفرعي", "الخصم", "الشحن", "الضريبة", "الإجمالي"];
  const lines = rows.map((o) =>
    [orderNumber(o.number), o.createdAt.toISOString(), o.customerName, o.customerPhone, o.customerEmail, o.shippingAddress.city, statusMeta[o.status].label, o.paymentMethod, o.subtotal / 100, o.discount / 100, o.shipping / 100, o.vat / 100, o.total / 100]
      .map(esc)
      .join(","),
  );
  const csv = "﻿" + [header.map(esc).join(","), ...lines].join("\n");
  return new Response(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="orders-${Date.now()}.csv"` },
  });
}
