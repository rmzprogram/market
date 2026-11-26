import type { Metadata } from "next";
import { LoginForm } from "./login-form";
import { Logo } from "@/components/store/logo";

export const metadata: Metadata = { title: "تسجيل الدخول — لوحة التحكم", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const demo = process.env.NODE_ENV !== "production" || process.env.SHOW_DEMO_CREDENTIALS === "true";
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-8">
          <Logo />
          <div>
            <h1 className="text-2xl font-bold">لوحة تحكم التاجر</h1>
            <p className="mt-1 text-zinc-500">سجّل الدخول لإدارة متجرك</p>
          </div>
          <LoginForm next={next ?? "/admin"} />
          {demo && (
            <div className="rounded-xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-600">
              <b className="block text-ink">بيانات تجريبية</b>
              <span dir="ltr" className="font-mono">{process.env.ADMIN_EMAIL} / {process.env.ADMIN_PASSWORD}</span>
            </div>
          )}
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-primary-900 lg:block">
        <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "24px 24px" }} />
        <div className="absolute -bottom-32 -start-32 size-[30rem] rounded-full bg-accent-400/20 blur-3xl" />
        <div className="relative flex h-full flex-col justify-end p-16 text-white">
          <p className="text-4xl leading-tight font-bold">كل ما تحتاجه لإدارة<br />متجرك في مكان واحد</p>
          <ul className="mt-8 space-y-3 text-primary-100/80">
            <li>✓ متابعة المبيعات والأرباح لحظيًا</li>
            <li>✓ إدارة المنتجات والمخزون والتنبيهات</li>
            <li>✓ تحديث حالات الطلبات وأرقام الشحن</li>
            <li>✓ كوبونات الخصم وإعدادات الضريبة والشحن</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
