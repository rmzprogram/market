import { desc } from "drizzle-orm";
import { Trash2 } from "lucide-react";
import { db, coupons } from "@/db";
import { formatDate, formatPrice } from "@/lib/format";
import { PageHeader, Table, Th, Td, Empty } from "@/components/admin/ui";
import { CouponForm } from "@/components/admin/simple-forms";
import { ConfirmButton } from "@/components/admin/form-state";
import { toggleCouponAction, deleteCouponAction } from "../actions";

export default async function Coupons() {
  const rows = await db.select().from(coupons).orderBy(desc(coupons.createdAt));
  return (
    <>
      <PageHeader title="كوبونات الخصم" subtitle="أنشئ أكواد خصم لحملاتك التسويقية والمؤثرين" />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        {rows.length === 0 ? <Empty text="لا توجد كوبونات" /> : (
          <Table>
            <thead><tr><Th>الكود</Th><Th>الخصم</Th><Th>الحد الأدنى</Th><Th>الاستخدام</Th><Th>الانتهاء</Th><Th>الحالة</Th><Th /></tr></thead>
            <tbody>
              {rows.map((c) => {
                const expired = c.expiresAt && c.expiresAt < new Date();
                return (
                  <tr key={c.id}>
                    <Td><span className="rounded-md bg-zinc-100 px-2 py-1 font-mono text-xs font-bold" dir="ltr">{c.code}</span></Td>
                    <Td className="font-semibold">{c.type === "percent" ? `${c.value}٪` : formatPrice(c.value)}</Td>
                    <Td className="text-zinc-600">{c.minSubtotal ? formatPrice(c.minSubtotal) : "—"}</Td>
                    <Td className="text-zinc-600 tabular-nums">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ""}</Td>
                    <Td className="text-zinc-600">{c.expiresAt ? formatDate(c.expiresAt) : "بدون"}</Td>
                    <Td>
                      <form action={toggleCouponAction}>
                        <input type="hidden" name="id" value={c.id} />
                        <input type="hidden" name="active" value={String(c.active)} />
                        <button className={`badge ${expired ? "bg-zinc-100 text-zinc-500 ring-zinc-400/20" : c.active ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20" : "bg-zinc-100 text-zinc-600 ring-zinc-400/20"}`}>
                          {expired ? "منتهي" : c.active ? "فعّال" : "معطّل"}
                        </button>
                      </form>
                    </Td>
                    <Td>
                      <form action={deleteCouponAction}>
                        <input type="hidden" name="id" value={c.id} />
                        <ConfirmButton message="حذف الكوبون؟" className="text-zinc-400 hover:text-rose-600"><Trash2 className="size-4" /></ConfirmButton>
                      </form>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
        <CouponForm />
      </div>
    </>
  );
}
