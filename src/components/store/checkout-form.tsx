"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { Loader2, Tag, Lock, X } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { useHydrated } from "@/lib/use-hydrated";
import { formatPrice } from "@/lib/format";
import { ProductImage } from "@/components/ui/product-image";
import { quoteAction, placeOrderAction, type Quote } from "@/app/(store)/checkout/actions";

export function CheckoutForm({ cities }: { cities: string[] }) {
  const items = useCart((s) => s.items);
  const hydrated = useHydrated();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [quoting, startQuote] = useTransition();

  const lines = items.map((i) => ({ productId: i.productId, quantity: i.quantity }));
  const key = JSON.stringify(lines) + coupon;

  useEffect(() => {
    if (!hydrated || lines.length === 0) return;
    startQuote(async () => setQuote(await quoteAction(lines, coupon)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, hydrated]);

  if (!hydrated) return <div className="card h-96 animate-pulse" />;
  if (items.length === 0)
    return (
      <div className="card py-20 text-center">
        <p className="mb-4 font-semibold">سلتك فارغة</p>
        <Link href="/products" className="btn-primary">تصفح المنتجات</Link>
      </div>
    );

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "");
    startTransition(async () => {
      const res = await placeOrderAction({
        name: get("name"),
        email: get("email"),
        phone: get("phone").replace(/\s/g, ""),
        city: get("city"),
        district: get("district"),
        street: get("street"),
        notes: get("notes"),
        couponCode: quote?.couponCode ?? "",
        items: lines,
      });
      if (res?.error) setError(res.error);
    });
  }

  const t = quote?.totals;

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1fr_24rem]">
      <div className="space-y-6">
        <section className="card p-6">
          <h2 className="mb-5 text-lg font-bold">بيانات العميل</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="الاسم الكامل" name="name" autoComplete="name" required />
            <Field label="رقم الجوال" name="phone" placeholder="05XXXXXXXX" inputMode="tel" autoComplete="tel" dir="ltr" required />
            <Field label="البريد الإلكتروني" name="email" type="email" autoComplete="email" dir="ltr" required className="sm:col-span-2" />
          </div>
        </section>
        <section className="card p-6">
          <h2 className="mb-5 text-lg font-bold">عنوان الشحن</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="city">المدينة</label>
              <select id="city" name="city" className="input" required defaultValue="">
                <option value="" disabled>اختر المدينة</option>
                {cities.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <Field label="الحي" name="district" required />
            <Field label="الشارع ورقم المبنى" name="street" required className="sm:col-span-2" />
            <div className="sm:col-span-2">
              <label className="label" htmlFor="notes">ملاحظات (اختياري)</label>
              <textarea id="notes" name="notes" rows={2} className="input" placeholder="مثال: الاتصال قبل التوصيل" />
            </div>
          </div>
        </section>
      </div>

      <aside className="card h-fit space-y-5 p-6 lg:sticky lg:top-36">
        <h2 className="text-lg font-bold">ملخص الطلب</h2>
        <ul className="max-h-64 space-y-3 overflow-y-auto">
          {items.map((i) => (
            <li key={i.productId} className="flex items-center gap-3">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                <ProductImage src={i.image} alt={i.name} />
                <span className="absolute -top-0 -start-0 grid size-5 place-items-center rounded-ee-lg bg-ink text-[10px] font-bold text-white">{i.quantity}</span>
              </div>
              <span className="line-clamp-2 flex-1 text-sm">{i.name}</span>
              <span className="text-sm font-semibold">{formatPrice((quote?.lines.find((l) => l.productId === i.productId)?.price ?? i.price) * i.quantity)}</span>
            </li>
          ))}
        </ul>

        <div>
          {quote?.couponCode ? (
            <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800">
              <span className="flex items-center gap-2"><Tag className="size-4" /> تم تطبيق <b dir="ltr">{quote.couponCode}</b></span>
              <button type="button" onClick={() => { setCoupon(""); setCouponInput(""); }} aria-label="إزالة الكوبون"><X className="size-4" /></button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="كود الخصم" className="input" dir="ltr" aria-label="كود الخصم" />
              <button type="button" className="btn-outline" onClick={() => setCoupon(couponInput)} disabled={!couponInput || quoting}>تطبيق</button>
            </div>
          )}
          {quote?.couponError && coupon && <p className="mt-2 text-sm text-rose-600">{quote.couponError}</p>}
        </div>

        <dl className="space-y-2.5 border-t border-zinc-100 pt-4 text-sm">
          <Row label="المجموع الفرعي" value={t ? formatPrice(t.subtotal) : "…"} />
          {t && t.discount > 0 && <Row label="الخصم" value={`- ${formatPrice(t.discount)}`} className="text-emerald-700" />}
          <Row label="الشحن" value={t ? (t.shipping === 0 ? "مجاني" : formatPrice(t.shipping)) : "…"} />
          <div className="flex items-center justify-between border-t border-zinc-100 pt-3 text-base">
            <dt className="font-bold">الإجمالي</dt>
            <dd className="text-xl font-bold">{t ? formatPrice(t.total) : "…"}</dd>
          </div>
          {t && <p className="text-xs text-zinc-500">يشمل ضريبة القيمة المضافة: {formatPrice(t.vat)}</p>}
        </dl>

        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

        <button type="submit" className="btn-primary w-full py-3.5 text-base" disabled={pending || quoting || !quote}>
          {pending ? <Loader2 className="size-5 animate-spin" /> : <Lock className="size-4" />}
          المتابعة للدفع
        </button>
        <p className="text-center text-xs text-zinc-500">الدفع الآمن عبر بوابة ميسر · مدى · Visa · Mastercard · Apple Pay</p>
      </aside>
    </form>
  );
}

function Field({ label, name, className, ...props }: { label: string; name: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} className="input" {...props} />
    </div>
  );
}

function Row({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={`flex justify-between ${className ?? "text-zinc-600"}`}>
      <dt>{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
