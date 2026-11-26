import { CheckCircle2, XCircle } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { moyasarEnabled } from "@/lib/moyasar";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/simple-forms";

export default async function SettingsPage() {
  const s = await getSettings();
  const live = process.env.MOYASAR_SECRET_KEY?.startsWith("sk_live");
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://your-domain.com";
  return (
    <>
      <PageHeader title="الإعدادات" />
      <section className="card mb-6 max-w-2xl space-y-3 p-6">
        <h2 className="font-bold">بوابة الدفع — ميسر</h2>
        {moyasarEnabled() ? (
          <p className="flex items-center gap-2 text-sm text-emerald-700"><CheckCircle2 className="size-4" /> متصلة ({live ? "الوضع الحقيقي" : "وضع الاختبار"})</p>
        ) : (
          <p className="flex items-center gap-2 text-sm text-amber-700"><XCircle className="size-4" /> غير مهيأة — المتجر يعمل بوضع محاكاة الدفع</p>
        )}
        <div className="rounded-xl bg-zinc-50 p-4 text-xs leading-6 text-zinc-600">
          <p>رابط الـ Webhook لإضافته في لوحة ميسر:</p>
          <code className="block font-mono text-ink" dir="ltr">{site}/api/webhooks/moyasar</code>
        </div>
      </section>
      <SettingsForm settings={s} />
    </>
  );
}
