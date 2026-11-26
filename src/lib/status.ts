import type { OrderStatus } from "@/db/schema";

export const statusMeta: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: "بانتظار الدفع", className: "bg-amber-50 text-amber-700 ring-amber-600/20" },
  paid: { label: "مدفوع", className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20" },
  processing: { label: "قيد التجهيز", className: "bg-sky-50 text-sky-700 ring-sky-600/20" },
  shipped: { label: "تم الشحن", className: "bg-indigo-50 text-indigo-700 ring-indigo-600/20" },
  delivered: { label: "تم التوصيل", className: "bg-teal-50 text-teal-700 ring-teal-600/20" },
  cancelled: { label: "ملغي", className: "bg-rose-50 text-rose-700 ring-rose-600/20" },
  refunded: { label: "مسترجع", className: "bg-zinc-100 text-zinc-700 ring-zinc-600/20" },
};

/** الطلبات التي تُحتسب ضمن الإيرادات */
export const revenueStatuses: OrderStatus[] = ["paid", "processing", "shipped", "delivered"];
