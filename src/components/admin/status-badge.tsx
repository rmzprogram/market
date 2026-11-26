import type { OrderStatus } from "@/db/schema";
import { statusMeta } from "@/lib/status";

export function StatusBadge({ status }: { status: OrderStatus }) {
  const m = statusMeta[status];
  return <span className={`badge ${m.className}`}>{m.label}</span>;
}
