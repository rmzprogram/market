import { NextResponse, type NextRequest } from "next/server";
import { verifyMoyasarPayment } from "@/lib/orders";

/**
 * يعيد ميسر توجيه العميل هنا بعد الدفع: ?id=...&status=...&message=...
 * لا نعتمد على status في الرابط — نتحقق من العملية مباشرة عبر API ميسر.
 */
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.redirect(new URL("/", req.url));

  const result = await verifyMoyasarPayment(id);
  if (result.ok) {
    return NextResponse.redirect(new URL(`/orders/${result.orderId}?paid=1`, req.url));
  }
  if (result.orderId) {
    const url = new URL(`/checkout/pay/${result.orderId}`, req.url);
    url.searchParams.set("error", result.error);
    return NextResponse.redirect(url);
  }
  return NextResponse.redirect(new URL(`/?payment_error=${encodeURIComponent(result.error)}`, req.url));
}
