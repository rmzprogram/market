"use client";

import { useActionState } from "react";
import type { Order } from "@/db/schema";
import { orderStatus } from "@/db/schema";
import { statusMeta } from "@/lib/status";
import { updateOrderAction, refundOrderAction } from "@/app/admin/(panel)/actions";
import { SubmitButton, FormMessage } from "./form-state";

export function OrderActions({ order }: { order: Pick<Order, "id" | "status" | "trackingNumber" | "paymentId"> }) {
  const [state, action] = useActionState(updateOrderAction, null);
  const [refundState, refund] = useActionState(refundOrderAction, null);
  const canRefund = order.paymentId && !["pending", "refunded", "cancelled"].includes(order.status);
  return (
    <div className="space-y-4">
      <form action={action} className="card space-y-4 p-5">
        <h2 className="font-bold">تحديث الطلب</h2>
        <input type="hidden" name="id" value={order.id} />
        <div>
          <label className="label" htmlFor="status">الحالة</label>
          <select id="status" name="status" defaultValue={order.status} className="input">
            {orderStatus.enumValues.map((s) => <option key={s} value={s}>{statusMeta[s].label}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="trackingNumber">رقم الشحنة</label>
          <input id="trackingNumber" name="trackingNumber" defaultValue={order.trackingNumber ?? ""} className="input" dir="ltr" placeholder="SMSA / Aramex..." />
        </div>
        <FormMessage state={state} />
        <SubmitButton className="btn-primary w-full">حفظ التغييرات</SubmitButton>
      </form>
      {canRefund && (
        <form
          action={refund}
          onSubmit={(e) => { if (!confirm("سيتم استرجاع كامل المبلغ للعميل عبر ميسر. متابعة؟")) e.preventDefault(); }}
          className="card space-y-3 p-5"
        >
          <input type="hidden" name="id" value={order.id} />
          <h2 className="font-bold">استرجاع المبلغ</h2>
          <p className="text-sm text-zinc-500">يتم إرجاع المبلغ لبطاقة العميل مباشرة عبر بوابة ميسر.</p>
          <FormMessage state={refundState} />
          <SubmitButton className="btn-outline w-full text-rose-600 hover:bg-rose-50">استرجاع كامل المبلغ</SubmitButton>
        </form>
      )}
    </div>
  );
}
