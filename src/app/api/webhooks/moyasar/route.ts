import { NextResponse, type NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, orders } from "@/db";
import { verifyMoyasarPayment } from "@/lib/orders";

/**
 * Webhook ميسر — احتياط في حال أغلق العميل المتصفح قبل الرجوع للمتجر.
 * أضفه من لوحة ميسر: Settings > Webhooks
 * الرابط: https://your-domain.com/api/webhooks/moyasar
 */
function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

type WebhookEvent = {
  id: string;
  type: string; // payment_paid | payment_failed | payment_refunded ...
  secret_token: string;
  data: { id: string; metadata?: { order_id?: string } | null };
};

export async function POST(req: NextRequest) {
  const secret = process.env.MOYASAR_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "webhook not configured" }, { status: 503 });

  let event: WebhookEvent;
  try {
    event = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  if (typeof event.secret_token !== "string" || !safeEqual(event.secret_token, secret)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  switch (event.type) {
    case "payment_paid":
    case "payment_captured":
      // نعيد التحقق من API ميسر بدل الوثوق بمحتوى الرسالة
      await verifyMoyasarPayment(event.data.id);
      break;
    case "payment_refunded": {
      const orderId = event.data.metadata?.order_id;
      if (orderId) await db.update(orders).set({ status: "refunded", updatedAt: new Date() }).where(eq(orders.id, orderId));
      break;
    }
  }
  return NextResponse.json({ received: true });
}
