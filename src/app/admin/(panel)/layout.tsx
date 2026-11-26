import { count, eq } from "drizzle-orm";
import { db, orders } from "@/db";
import { Sidebar } from "@/components/admin/sidebar";
import { requireAdmin } from "@/lib/session";
import { storeConfig } from "@/lib/config";

export const dynamic = "force-dynamic";
export const metadata = { title: "لوحة التحكم", robots: { index: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [{ value: toProcess }] = await db.select({ value: count() }).from(orders).where(eq(orders.status, "paid"));
  return (
    <div className="min-h-dvh bg-zinc-50">
      <Sidebar storeName={storeConfig.name} email={admin.email} pendingCount={toProcess} />
      <div className="lg:ps-64">
        <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
