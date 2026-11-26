import "server-only";

/** وثائق ميسر: https://docs.moyasar.com */
const API = "https://api.moyasar.com/v1";

export type MoyasarPayment = {
  id: string;
  status: "initiated" | "paid" | "failed" | "authorized" | "captured" | "refunded" | "voided";
  amount: number;
  fee?: number;
  currency: string;
  description: string | null;
  metadata: Record<string, string> | null;
  source: { type: string; company?: string; name?: string; number?: string; message?: string | null };
  created_at: string;
};

export function moyasarEnabled() {
  return Boolean(process.env.MOYASAR_SECRET_KEY && process.env.NEXT_PUBLIC_MOYASAR_PUBLISHABLE_KEY);
}

/** وضع العرض: يسمح بمحاكاة الدفع عند عدم توفر مفاتيح ميسر (لمعرض الأعمال فقط) */
export function demoPaymentsEnabled() {
  return !moyasarEnabled() && process.env.DEMO_PAYMENTS !== "false";
}

function authHeader() {
  const key = process.env.MOYASAR_SECRET_KEY!;
  return "Basic " + Buffer.from(`${key}:`).toString("base64");
}

export async function fetchPayment(id: string): Promise<MoyasarPayment | null> {
  if (!/^[\w-]{8,64}$/.test(id)) return null;
  const res = await fetch(`${API}/payments/${encodeURIComponent(id)}`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

export async function refundPayment(id: string, amount?: number) {
  const res = await fetch(`${API}/payments/${encodeURIComponent(id)}/refund`, {
    method: "POST",
    headers: { Authorization: authHeader(), "Content-Type": "application/json" },
    body: JSON.stringify(amount ? { amount } : {}),
  });
  if (!res.ok) throw new Error(`فشل الاسترجاع من ميسر (${res.status})`);
  return (await res.json()) as MoyasarPayment;
}

export function paymentMethodLabel(p: Pick<MoyasarPayment, "source">) {
  const company = p.source.company?.toLowerCase();
  if (p.source.type === "applepay") return "Apple Pay";
  if (p.source.type === "stcpay") return "STC Pay";
  if (company === "mada") return "مدى";
  if (company) return company.charAt(0).toUpperCase() + company.slice(1);
  return p.source.type;
}
