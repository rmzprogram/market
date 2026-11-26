import { NextResponse, type NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db, orders } from "@/db";
import { fetchPayment } from "@/lib/moyasar";

/** يحفظ رقم عملية ميسر على الطلب (من on_completed) بعد التأكد أنها تخص هذا الطلب */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { paymentId?: string };
  if (!body.paymentId) return NextResponse.json({ error: "missing paymentId" }, { status: 400 });

  const payment = await fetchPayment(body.paymentId);
  if (!payment || payment.metadata?.order_id !== id) {
    return NextResponse.json({ error: "payment mismatch" }, { status: 400 });
  }
  await db
    .update(orders)
    .set({ paymentId: payment.id, updatedAt: new Date() })
    .where(and(eq(orders.id, id), eq(orders.status, "pending")));
  return NextResponse.json({ ok: true });
}
