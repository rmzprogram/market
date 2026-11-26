"use client";

import { useState, useTransition } from "react";
import { CreditCard, Loader2, FlaskConical } from "lucide-react";
import { simulatePaymentAction } from "@/app/(store)/checkout/actions";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/format";

const methods = [
  { id: "مدى", label: "مدى" },
  { id: "Visa", label: "Visa / Mastercard" },
  { id: "Apple Pay", label: "Apple Pay" },
];

/** بديل نموذج ميسر في وضع العرض (لا توجد مفاتيح API) */
export function DemoPayment({ orderId, amount }: { orderId: string; amount: number }) {
  const [method, setMethod] = useState("مدى");
  const [pending, start] = useTransition();
  return (
    <div className="space-y-5">
      <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <FlaskConical className="size-5 shrink-0" />
        <p>
          <b>وضع العرض:</b> لم تُضبط مفاتيح ميسر بعد، لذا سيتم محاكاة عملية الدفع. أضف
          <code className="mx-1 rounded bg-white px-1" dir="ltr">MOYASAR_SECRET_KEY</code>
          لتفعيل الدفع الحقيقي.
        </p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {methods.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMethod(m.id)}
            className={cn("rounded-xl border px-3 py-3 text-sm font-semibold transition", method === m.id ? "border-primary-600 bg-primary-50 text-primary-800 ring-2 ring-primary-600/20" : "border-zinc-200 hover:border-zinc-300")}
          >
            {m.label}
          </button>
        ))}
      </div>
      {method !== "Apple Pay" && (
        <div className="space-y-3" dir="ltr">
          <input className="input" placeholder="Name on card" defaultValue="Demo Customer" />
          <div className="relative">
            <CreditCard className="absolute end-3 top-1/2 size-5 -translate-y-1/2 text-zinc-400" />
            <input className="input font-mono" defaultValue={method === "مدى" ? "4201 3200 0000 0000" : "4111 1111 1111 1111"} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input className="input font-mono" defaultValue="12 / 29" />
            <input className="input font-mono" defaultValue="123" />
          </div>
        </div>
      )}
      <button
        className={cn("btn w-full py-3.5 text-base", method === "Apple Pay" ? "bg-black text-white hover:bg-zinc-800" : "btn-primary")}
        disabled={pending}
        onClick={() => start(() => simulatePaymentAction(orderId, method))}
      >
        {pending && <Loader2 className="size-5 animate-spin" />}
        {method === "Apple Pay" ? " Pay" : `ادفع ${formatPrice(amount)}`}
      </button>
    </div>
  );
}
